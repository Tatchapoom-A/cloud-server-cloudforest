# How to run

1. Run command `npm install` to install dependencies.
2. Run command `npm run dev` to run project.


# Data Schema

## User
- id: string
- email: string
- password: string

## Server
- id: string
- userId: string
- sku: string
- powerState: string
- createdAt: Date

## Activity Logs
- userId: string
- action: string
- metadata: any