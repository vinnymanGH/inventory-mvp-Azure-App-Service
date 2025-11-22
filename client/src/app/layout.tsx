import * as React from 'react';
import ThemeRegistry from './ThemeRegistry';

export const metadata = {
    title: 'Inventory MVP',
    description: 'Simple Inventory System',
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en">
            <body>
                <ThemeRegistry>{children}</ThemeRegistry>
            </body>
        </html>
    );
}
