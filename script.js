
async function apiRequest(path) {
  const response = await fetch(path);

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || "Request failed");
  }

  return response;
}

// อ่านสถานะ ESP32
async function updateStatus() {
  try {
    const response = await fetch("/api/status");

    if (!response.ok) {
      throw new Error("Cannot connect to ESP32");
    }

    const data = await response.json();

    // Temperature
    document.getElementById("temperature").textContent =
      data.temperature ?? "--";

    // Humidity
    document.getElementById("humidity").textContent =
      data.humidity ?? "--";

    // Fan
    const fan = document.getElementById("fanStatus");

    fan.textContent = data.fan ? "ON" : "OFF";

    fan.className = data.fan
      ? "value status-on"
      : "value status-off";

    // Mode
    document.getElementById("currentMode").textContent =
      data.mode.toUpperCase();

    // WiFi
    const wifi = document.getElementById("wifiStatus");

    wifi.textContent = data.wifi
      ? "WiFi: CONNECTED"
      : "WiFi: DISCONNECTED";

    wifi.className = data.wifi
      ? "wifi connected"
      : "wifi disconnected";

    document.getElementById("wifiText").textContent =
      data.wifi ? "Connected" : "Disconnected";

    document.getElementById("ipAddress").textContent =
      data.ip || "--";

    document.getElementById("sensorStatus").textContent =
      data.sensorOK ? "Working" : "Error";

    // Threshold
    document.getElementById("thresholdOn").value =
      data.thresholdOn;

    document.getElementById("thresholdOff").value =
      data.thresholdOff;

    // Timer
    document.getElementById("timerStatus").textContent =
      data.timerActive
        ? "Timer remaining: " + data.timerRemaining + " sec"
        : "Timer: OFF";

    // Disable manual control in Auto mode
    const manualMode = data.mode === "manual";

    document.querySelector(".on-btn").disabled = !manualMode;
    document.querySelector(".off-btn").disabled = !manualMode;

  } catch (error) {
    document.getElementById("wifiStatus").textContent =
      "WiFi: NO DEVICE RESPONSE";

    document.getElementById("wifiStatus").className =
      "wifi disconnected";

    document.getElementById("wifiText").textContent =
      "No device response";
  }
}

// เลือกโหมด
async function setMode(mode) {
  try {
    await apiRequest("/api/mode?value=" + mode);
    await updateStatus();
  } catch (error) {
    alert("ไม่สามารถเปลี่ยนโหมดได้");
  }
}

// เปิดหรือปิดพัดลม
async function fanControl(state) {
  try {
    await apiRequest("/api/fan?state=" + state);
    await updateStatus();
  } catch (error) {
    alert("ไม่สามารถควบคุมพัดลมได้");
  }
}

// บันทึกค่าอุณหภูมิ
async function saveThreshold() {
  const onValue = Number(
    document.getElementById("thresholdOn").value
  );

  const offValue = Number(
    document.getElementById("thresholdOff").value
  );

  if (
    !Number.isFinite(onValue) ||
    !Number.isFinite(offValue) ||
    onValue <= offValue
  ) {
    alert("ค่าเปิดพัดลมต้องมากกว่าค่าปิดพัดลม");
    return;
  }

  try {
    await apiRequest(
      `/api/threshold?on=${onValue}&off=${offValue}`
    );

    alert("บันทึกค่าเรียบร้อย");
    await updateStatus();

  } catch (error) {
    alert("บันทึกค่าไม่สำเร็จ");
  }
}

// ตั้งเวลาปิดพัดลม
async function startTimer() {
  const minutes = Number(
    document.getElementById("timerMinutes").value
  );

  if (
    !Number.isInteger(minutes) ||
    minutes < 1 ||
    minutes > 1440
  ) {
    alert("กรุณาใส่เวลาตั้งแต่ 1 ถึง 1440 นาที");
    return;
  }

  try {
    await apiRequest(
      "/api/timer?minutes=" + minutes
    );

    alert("เริ่มตั้งเวลาแล้ว");
    await updateStatus();

  } catch (error) {
    alert("ตั้งเวลาไม่สำเร็จ ตรวจสอบว่าอยู่ในโหมด Manual");
  }
}

// ยกเลิก Timer
async function cancelTimer() {
  try {
    await apiRequest("/api/timer?minutes=0");
    await updateStatus();
  } catch (error) {
    alert("ยกเลิก Timer ไม่สำเร็จ");
  }
}

// อัปเดตข้อมูลทุก 2 วินาที
updateStatus();
setInterval(updateStatus, 2000);
