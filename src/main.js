const { invoke } = window.__TAURI__.core;

const recordBtn = document.getElementById("recordBtn");
const output = document.getElementById("output");

let mediaRecorder;
let audioChunks = [];
let isRecording = false;

async function initMicrophone() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaRecorder = new MediaRecorder(stream);

    mediaRecorder.ondataavailable = (event) => {
      audioChunks.push(event.data);
    };

    mediaRecorder.onstop = async () => {
      const audioBlob = new Blob(audioChunks, { type: "audio/webm" });
      audioChunks = [];

      const arrayBuffer = await audioBlob.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);
      const base64Audio = btoa(
        uint8Array.reduce((data, byte) => data + String.fromCharCode(byte), "")
      );

      await invoke("receive_audio", { audio: base64Audio });
      console.log("Audio sent to backend");
    };

    console.log("Microphone ready");
  } catch (err) {
    alert("Microphone permission denied");
    console.error(err);
  }
}

initMicrophone();

recordBtn.addEventListener("click", () => {
  if (!mediaRecorder) return;

  if (!isRecording) {
    audioChunks = [];
    mediaRecorder.start();
    isRecording = true;
    recordBtn.innerText = "Stop Recording";
    recordBtn.classList.add("recording");
  } else {
    mediaRecorder.stop();
    isRecording = false;
    recordBtn.innerText = "Start Recording";
    recordBtn.classList.remove("recording");
  }
});
