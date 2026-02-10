#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::command;
use base64::engine::general_purpose;
use base64::Engine;

#[command]
async fn receive_audio(audio: String) -> Result<String, String> {
    let audio_bytes = general_purpose::STANDARD
        .decode(audio)
        .map_err(|_| "Failed to decode audio")?;

    println!("Received {} bytes", audio_bytes.len());

    Ok("Audio received successfully".to_string())
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![receive_audio])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
