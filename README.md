1. **Overview**
   - Real-time updates
   - Charts and visualizations in the form of feeds
   - Safety status indicators
   - flask==3.0.3
   - flask-cors==4.0.1
   - gunicorn==22.0.0
   - azure-cosmos==4.17.1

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
   - `"/api/events"` Return sensor data and counts for the dashboard's thirty second polling. args include location and statistic type.
     - example `"GET /api/events?limit=50&sensor_id=nac_sensor&statistic_id=avg_ice HTTP/1.1" 200 -`
   - `"/"` Serve the live analytics dashboard.
     
8. **Deployment to Azure App Service**
   - Create App Service
   - Python 3.12
   - Set environment variables `COSMOSDB_URL` `COSMOSDB_KEY`
   - Deploy App from GitHub
9. **Dashboard Features**
   - Real-time updates
   - Charts and visualizations in the form of feeds
   - Safety status indicators
10. **Troubleshooting**
   - Ensure environment variables `COSMOSDB_URL` `COSMOSDB_KEY` are set
