targetScope = 'resourceGroup'

param location string = resourceGroup().location
param appName string = 'inventory-mvp'

module resources 'resources.bicep' = {
  name: 'resources-deployment'
  params: {
    location: location
    appName: appName
  }
}

output backendAppName string = resources.outputs.backendAppName
output backendAppUrl string = resources.outputs.backendAppUrl
output staticWebAppName string = resources.outputs.staticWebAppName
output cosmosAccountName string = resources.outputs.cosmosAccountName
output appServicePlanName string = resources.outputs.appServicePlanName
