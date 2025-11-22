param location string
param appName string
param staticWebAppLocation string = 'eastus2'
param repoUrl string = 'https://github.com/placeholder/repo'
param branch string = 'main'

var uniqueSuffix = uniqueString(resourceGroup().id)
var sanitizedAppName = replace(replace(toLower(appName), '-', ''), '_', '')
var acrName = take('${sanitizedAppName}acr${uniqueSuffix}', 50)
var logAnalyticsName = '${appName}-la-${uniqueSuffix}'
var appInsightsName = '${appName}-ai-${uniqueSuffix}'
var cosmosAccountName = '${toLower(appName)}-cosmos-${uniqueSuffix}'
var containerAppEnvName = '${appName}-env-${uniqueSuffix}'
var backendAppName = take('${appName}-api-${uniqueSuffix}', 32)
var staticWebAppName = '${appName}-swa-${uniqueSuffix}'

// Log Analytics (Required for Container Apps)
resource logAnalytics 'Microsoft.OperationalInsights/workspaces@2022-10-01' = {
  name: logAnalyticsName
  location: location
  properties: {
    sku: {
      name: 'PerGB2018'
    }
    retentionInDays: 30
  }
}

// Application Insights
resource appInsights 'Microsoft.Insights/components@2020-02-02' = {
  name: appInsightsName
  location: location
  kind: 'web'
  properties: {
    Application_Type: 'web'
    WorkspaceResourceId: logAnalytics.id
  }
}

// Azure Container Registry
resource acr 'Microsoft.ContainerRegistry/registries@2023-01-01-preview' = {
  name: acrName
  location: location
  sku: {
    name: 'Basic'
  }
  properties: {
    adminUserEnabled: true
  }
}

// Container Apps Environment
resource containerAppEnv 'Microsoft.App/managedEnvironments@2022-10-01' = {
  name: containerAppEnvName
  location: location
  properties: {
    appLogsConfiguration: {
      destination: 'log-analytics'
      logAnalyticsConfiguration: {
        customerId: logAnalytics.properties.customerId
        sharedKey: logAnalytics.listKeys().primarySharedKey
      }
    }
  }
}

// Container App (Backend)
resource backendApp 'Microsoft.App/containerApps@2022-10-01' = {
  name: backendAppName
  location: location
  properties: {
    managedEnvironmentId: containerAppEnv.id
    configuration: {
      ingress: {
        external: true
        targetPort: 3001
        allowInsecure: false
      }
      secrets: [
        {
          name: 'cosmos-db-key'
          value: cosmosAccount.listKeys().primaryMasterKey
        }
        {
          name: 'acr-password'
          value: acr.listCredentials().passwords[0].value
        }
      ]
      registries: [
        {
          server: acr.properties.loginServer
          username: acr.listCredentials().username
          passwordSecretRef: 'acr-password'
        }
      ]
    }
    template: {
      containers: [
        {
          name: 'backend'
          image: 'mcr.microsoft.com/azuredocs/aci-helloworld'
          resources: {
            cpu: json('0.25')
            memory: '0.5Gi'
          }
          env: [
            {
              name: 'COSMOS_DB_ENDPOINT'
              value: cosmosAccount.properties.documentEndpoint
            }
            {
              name: 'COSMOS_DB_KEY'
              secretRef: 'cosmos-db-key'
            }
            {
              name: 'PORT'
              value: '3001'
            }
          ]
        }
      ]
      scale: {
        minReplicas: 0
        maxReplicas: 1
      }
    }
  }
}

// Cosmos DB (Free Tier - Provisioned Throughput)
resource cosmosAccount 'Microsoft.DocumentDB/databaseAccounts@2023-04-15' = {
  name: cosmosAccountName
  location: location
  kind: 'GlobalDocumentDB'
  properties: {
    databaseAccountOfferType: 'Standard'
    enableFreeTier: true
    locations: [
      {
        locationName: location
        failoverPriority: 0
        isZoneRedundant: false
      }
    ]
  }
}

resource cosmosDb 'Microsoft.DocumentDB/databaseAccounts/sqlDatabases@2023-04-15' = {
  parent: cosmosAccount
  name: 'InventoryDB'
  properties: {
    resource: {
      id: 'InventoryDB'
    }
    options: {
      throughput: 1000 // Explicitly set throughput to match Free Tier limit
    }
  }
}

// Static Web App
resource staticWebApp 'Microsoft.Web/staticSites@2022-09-01' = {
  name: staticWebAppName
  location: staticWebAppLocation
  sku: {
    name: 'Free'
    tier: 'Free'
  }
  properties: {
    repositoryUrl: repoUrl
    branch: branch
    provider: 'GitHub'
    stagingEnvironmentPolicy: 'Enabled'
    allowConfigFileUpdates: true
  }
}

output backendAppName string = backendApp.name
output backendAppUrl string = backendApp.properties.configuration.ingress.fqdn
output staticWebAppName string = staticWebApp.name
output cosmosAccountName string = cosmosAccount.name
output acrName string = acr.name
