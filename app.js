const video = document.getElementById("video");
const canvas = document.getElementById("overlay");
const statusEl = document.getElementById("status");
const MODEL =
  "https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.14/model";

async function setupCamera() {
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: "user" },
    audio: false,
  });
  video.srcObject = stream;
  await video.play();
}

async function loop() {
  const displaySize = { width: video.clientWidth, height: video.clientHeight };
  faceapi.matchDimensions(canvas, displaySize);
  const detections = await faceapi
    .detectAllFaces(video, new faceapi.TinyFaceDetectorOptions())
    .withFaceLandmarks();
  const resized = faceapi.resizeResults(detections, displaySize);
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  faceapi.draw.drawDetections(canvas, resized);
  faceapi.draw.drawFaceLandmarks(canvas, resized);
  statusEl.textContent =
    resized.length === 0
      ? "No face"
      : resized.length === 1
        ? "1 face"
        : `${resized.length} faces`;
  requestAnimationFrame(loop);
}

async function main() {
  try {
    statusEl.textContent = "Loading models…";
    await Promise.all([
      faceapi.nets.tinyFaceDetector.loadFromUri(MODEL),
      faceapi.nets.faceLandmark68Net.loadFromUri(MODEL),
    ]);
    statusEl.textContent = "Starting camera…";
    await setupCamera();
    canvas.width = video.clientWidth;
    canvas.height = video.clientHeight;
    statusEl.textContent = "Ready";
    loop();
  } catch (err) {
    statusEl.textContent = "Camera/models failed — use HTTPS or localhost";
    console.error(err);
  }
}

main();
