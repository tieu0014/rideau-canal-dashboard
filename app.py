"""CST8916: demonstrate a clickstream's journey through Azure Event Hubs.

The /track route produces events. A background consumer keeps recent windows and
shopper summaries in memory. The dashboard polls /api/events to display them.
"""

import atexit
import json
import os
import threading
from datetime import datetime, timezone

from azure.core.exceptions import AzureError
from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
from azure.cosmos import CosmosClient


app = Flask(__name__)
CORS(app)

# Configuration: use terminal variables locally or App Service app settings.
COSMOSDB_URL = os.environ.get('COSMOSDB_URL')
COSMOSDB_KEY = os.environ.get('COSMOSDB_KEY')

client = CosmosClient(COSMOSDB_URL, credential=COSMOSDB_KEY)
database = client.get_database_client("RideauCanalDB")
container = database.get_container_client("SensorAggregations")

# HTTP routes

@app.route("/")
def dashboard():
    """Serve the live analytics dashboard."""
    return send_from_directory("templates", "dashboard.html")


@app.route("/api/events", methods=["GET"])
def get_events():
    """Return sensor data and counts for the dashboard's thirty second polling.
    """
    result={}
    if(request.args.get("sensor_id")!=None and request.args.get("statistic_id")!=None):
        chartquery = f'SELECT TOP 12 c.timestamp, c.{request.args.get("statistic_id")} FROM c WHERE c.location="{request.args.get("sensor_id")}" ORDER BY c._ts DESC'
        print(chartquery)
        result["chart"]=list(container.query_items(
        query=chartquery
        ))
    #Select latest 3 entries from Cosmos DB
    defaultquery = "SELECT TOP 3 * FROM c ORDER BY c._ts DESC"
    result["default"] = list(container.query_items(
    query=defaultquery,
    enable_cross_partition_query=True # Required if not filtering by a single partition key
    ))
    #result = [{"DeviceId":"fa_sensor","avg_ice":24.642368715645294,"min_ice":20.326438629169388,"max_ice":39.45442607593079,"avg_surface":-4.583075627695525,"min_surface":-19.355359678211045,"max_surface":5.65907028844525,"max_snow":49.575832760956104,"avg_external":-7.642729749977023,"EventTime":"2026-12-09T08:15:00.0000000Z","ReadCount":33},{"DeviceId":"nac_sensor","avg_ice":32.21197905468276,"min_ice":22.94106522582426,"max_ice":39.44729010265193,"avg_surface":-7.660847783776159,"min_surface":-17.718339334137895,"max_surface":4.173934728594311,"max_snow":47.16958998419483,"avg_external":-4.9560731095970905,"EventTime":"2026-12-09T08:15:00.0000000Z","ReadCount":8},{"DeviceId":"dl_sensor","avg_ice":29.009288583709356,"min_ice":20.675375653875573,"max_ice":38.67195786342841,"avg_surface":-5.937518644286135,"min_surface":-18.068399007482,"max_surface":4.999546226453848,"max_snow":49.42621347821337,"avg_external":-7.313663872015969,"EventTime":"2026-12-09T08:15:00.0000000Z","ReadCount":9}]
    #print(result)
    #print(result[0])
    #print(result[0]["avg_ice"])
    #print(type(result))
    return jsonify(result), 200


@app.route("/health", methods=["GET"])
def health():
    """Report known consumer failures; waiting alone does not verify connectivity."""
    status = get_consumer_status()
    failed = status["state"] in {"error", "stopped"}
    status_code = 503 if failed else 200
    return jsonify({
        "status": "degraded" if failed else "running",
        "consumer": status,
    }), status_code

if __name__ == "__main__":
    # Disable the reloader so it does not start a second consumer.
    app.run(debug=False, host="0.0.0.0", port=8000)
