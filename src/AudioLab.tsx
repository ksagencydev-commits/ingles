import { useState, useEffect, useRef } from "react";
export default function AudioLab({
  speaking,
  text,
}: {
  speaking: boolean;
  text: string;
}) {
  const [rate, speed] = useState(1),
    [url, set] = useState(""),
    [msg, status] = useState(""),
    [recording, toggle] = useState(false);
  const ref = useRef<MediaRecorder | null>(null);
  useEffect(() => {
    window.speechSynthesis?.getVoices();
    return () => {
      window.speechSynthesis?.cancel();
      ref.current?.stream.getTracks().forEach((t) => t.stop());
      if (url) URL.revokeObjectURL(url);
    };
  }, [url]);
  function play() {
    const voice = window.speechSynthesis
      ?.getVoices()
      .find((v) => v.localService && v.lang.startsWith("en"));
    if (!voice)
      return status("Voz inglesa local indisponível. Use a transcrição.");
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice;
    u.rate = rate;
    u.lang = voice.lang;
    u.onerror = () => status("Áudio indisponível.");
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  }
  async function record() {
    if (recording) {
      ref.current?.stop();
      return;
    }
    let stream: MediaStream | undefined;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!refButton.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      const r = (ref.current = new MediaRecorder(stream));
      r.ondataavailable = (e) => set(URL.createObjectURL(e.data));
      r.onstop = () => {
        r.stream.getTracks().forEach((t) => t.stop());
        toggle(false);
      };
      r.start();
      toggle(true);
    } catch {
      stream?.getTracks().forEach((t) => t.stop());
      status("Microfone indisponível. Leia em voz alta e compare manualmente.");
    }
  }
  const refButton = useRef<HTMLButtonElement>(null);
  return (
    <>
      <h1>{speaking ? "Speaking" : "Listening"}</h1>
      <label>
        Velocidade · {rate}×
        <input
          type="range"
          min=".5"
          max="1.5"
          step=".25"
          value={rate}
          onChange={(e) => speed(+e.target.value)}
        />
      </label>
      <button onClick={play}>Ouvir exemplo</button>
      <p role="status">{msg}</p>
      <details>
        <summary>Transcrição</summary>
        {text}
      </details>
      {speaking && (
        <>
          <p>
            Repita em voz alta e compare com o exemplo. A gravação é opcional e
            descartada ao sair.
          </p>
          <button ref={refButton} onClick={record}>
            {recording ? "Parar" : "Gravar minha voz"}
          </button>
          {url && <audio controls src={url} />}
        </>
      )}
    </>
  );
}
