(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);

  let selectedSensor = "",
    selectedStatistic = "",
    requestNumber = 0,
    timer;
    
  // Set safety status
  function getSafetyStatus(data){
    let safetyStatus="Unknown";
    if (data.avg_ice >= 30 && data.avg_surface <= -2){
      safetyStatus="Safe";
      $(data.location+"-safety-status").className = "kpi safe";
    }else if(data.avg_ice >= 25 && data.avg_surface <= 0){
      safetyStatus="Caution";
      $(data.location+"-safety-status").className = "kpi unknown";
    }else{
      safetyStatus="Unsafe";
      $(data.location+"-safety-status").className = "kpi unsafe";
    }
    $(data.location+"-safety-status").textContent=safetyStatus;
  }
  // Render the data for specific sensor
  function renderData(data) {
    for (const [id, value] of Object.entries({
      [data.location+"-ice-thickness"]: data.avg_ice,
      [data.location+"-surface-temperature"]: data.avg_surface,
      [data.location+"-external-temperature"]: data.avg_external,
      [data.location+"-snow-accumulation"]: data.max_snow,
    }))
      $(id).textContent = value.toFixed(2) ?? 0;
  }
  // Render the history chart for a specific sensor and statistic
  function renderHistoryChart(data) {
    if (selectedSensor=="" || selectedStatistic==""){
      $("chart-data").innerHTML = `<tr ><td colspan="6" class="empty">Sensor history…</td></tr>`
      return
    }
    const max = Math.max(...data.map(item => item[selectedStatistic]));
    const min = Math.min(...data.map(item => item[selectedStatistic]));
    $("chart-data").innerHTML = data.reverse().map(item => 
      `<div class="bar-row"><span class="bar-label">${(item.timestamp)}</span><div class="bar-track"><div class="bar-fill" style="width:${((item[selectedStatistic]-min) / (max-min)) * 100}%"></div></div><span class="bar-count">${item[selectedStatistic]}</span></div>`
    )
    .join("")  
  }
  // Function to print data in a <p></p> element near the top of the page for testing
  function test(testData){
    $("test").textContent = testData;
  }
  // Update dashboard with the latest data
  async function refresh() {
    clearTimeout(timer);
    const request = ++requestNumber;
    try {
      const query = new URLSearchParams({ limit: "50" });
      if (selectedSensor) query.set("sensor_id", selectedSensor);
      if (selectedStatistic) query.set("statistic_id", selectedStatistic);
      const response = await fetch(`/api/events?${query}`, {
        signal: AbortSignal.timeout(10000),
        cache: "no-store",
      });
      if (!response.ok) throw new Error("Dashboard request failed");
      const data = await response.json();
      if (request !== requestNumber) return;
      renderData(data["default"][0]);
      renderData(data["default"][1]);
      renderData(data["default"][2]);
      getSafetyStatus(data["default"][0]);
      getSafetyStatus(data["default"][1]);
      getSafetyStatus(data["default"][2]);
      renderHistoryChart(data["chart"]);
      $("stale-message").hidden = true;
      $("last-refresh").textContent =
        `Updated ${new Date().toLocaleTimeString()}`;
    } catch {
      if (request === requestNumber) $("stale-message").hidden = false;
    } finally {
      if (request === requestNumber) timer = setTimeout(refresh, 30000);
    }
  }
  function selectSensor(sensorId) {
    selectedSensor = sensorId;
    $("sensor-filter").value = sensorId;
    refresh();
  }
  $("sensor-filter").addEventListener("change", (event) =>
    selectSensor(event.target.value),
  );
    function selectStatistic(statisticId) {
    selectedStatistic = statisticId;
    $("statistic-filter").value = statisticId;
    refresh();
  }
  $("statistic-filter").addEventListener("change", (event) =>
    selectStatistic(event.target.value),
  );
  refresh();
})();
