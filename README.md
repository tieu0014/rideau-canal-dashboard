1. **Overview**
   - Dashboard features
   - Technologies used

2. **Prerequisites**
   - python
   - requirements.txt
4. **Installation**
   - Copy repo
   ```
    py -3 -m venv .venv
    .\.venv\Scripts\Activate.ps1
    python -m pip install -r requirements.txt
   ``` 
6. **Configuration**
   Set environment variables.
   ```
   $env:COSMOSDB_URL = 'PASTE-YOUR-URL-HERE'
   $env:COSMOSDB_KEY = 'PASTE-YOUR-KEY-HERE'
   ```
7. **API Endpoints**
   - `"/api/events"` Return sensor data and counts for the dashboard's thirty second polling.
     - example `"GET /api/events?limit=50&sensor_id=nac_sensor&statistic_id=avg_ice HTTP/1.1" 200 -`
   - `"/"` Serve the live analytics dashboard.
     
8. **Deployment to Azure App Service**
   - Step-by-step deployment guide
   - Configuration settings
9. **Dashboard Features**
   - Real-time updates
   - Charts and visualizations
   - Safety status indicators
10. **Troubleshooting**
   - Common issues and fixes
