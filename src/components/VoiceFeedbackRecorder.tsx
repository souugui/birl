import { useEffect, useRef, useState } from 'react';
import { Mic, RotateCcw, Square, Trash2 } from 'lucide-react';
import {
  MAX_VOICE_NOTE_SECONDS,
  base64ToDataUrl,
  blobToBase64,
  getSupportedAudioMimeType,
} from '../lib/audio';

interface RecordedVoiceNote {
  audioBase64: string;
  mimeType: string;
  durationSeconds: number;
}

interface VoiceFeedbackRecorderProps {
  initialValue?: RecordedVoiceNote | null;
  onSave: (note: RecordedVoiceNote) => void;
  onRemove: () => void;
}

export function VoiceFeedbackRecorder({
  initialValue = null,
  onSave,
  onRemove,
}: VoiceFeedbackRecorderProps) {
  const [status, setStatus] = useState<'idle' | 'recording' | 'recorded'>(
    initialValue ? 'recorded' : 'idle',
  );
  const [elapsedSec, setElapsedSec] = useState(
    initialValue?.durationSeconds ?? 0,
  );
  const [recorded, setRecorded] = useState<RecordedVoiceNote | null>(
    initialValue,
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startedAtRef = useRef<number>(0);
  const intervalRef = useRef<number | null>(null);

  const cleanupStream = () => {
    if (intervalRef.current) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      cleanupStream();
    };
  }, []);

  const stopRecording = () => {
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      recorder.stop();
    }
  };

  const startRecording = async () => {
    setErrorMessage(null);
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setErrorMessage(
        'Este navegador não permite gravar áudio. Tudo bem, o áudio é opcional!',
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mimeType = getSupportedAudioMimeType();
      const options: MediaRecorderOptions = mimeType
        ? { mimeType, audioBitsPerSecond: 20000 }
        : { audioBitsPerSecond: 20000 };

      const recorder = new MediaRecorder(stream, options);
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];
      startedAtRef.current = Date.now();
      setElapsedSec(0);
      setStatus('recording');

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        const finalDuration = Math.max(
          1,
          Math.min(
            MAX_VOICE_NOTE_SECONDS,
            Math.round((Date.now() - startedAtRef.current) / 1000),
          ),
        );
        cleanupStream();

        const blobType = recorder.mimeType || mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: blobType });
        if (blob.size === 0) {
          setStatus('idle');
          return;
        }

        try {
          const audioBase64 = await blobToBase64(blob);
          const note: RecordedVoiceNote = {
            audioBase64,
            mimeType: blobType,
            durationSeconds: finalDuration,
          };
          setRecorded(note);
          setElapsedSec(finalDuration);
          setStatus('recorded');
          onSave(note);
        } catch {
          setErrorMessage('Não foi possível salvar o áudio. Tente novamente.');
          setStatus('idle');
        }
      };

      recorder.start();

      intervalRef.current = window.setInterval(() => {
        const sec = Math.floor((Date.now() - startedAtRef.current) / 1000);
        setElapsedSec(sec);
        if (sec >= MAX_VOICE_NOTE_SECONDS) {
          stopRecording();
        }
      }, 250);
    } catch {
      cleanupStream();
      setErrorMessage(
        'Permissão de microfone negada. Se quiser gravar, libere o microfone no navegador.',
      );
      setStatus('idle');
    }
  };

  const handleDelete = () => {
    setRecorded(null);
    setElapsedSec(0);
    setStatus('idle');
    onRemove();
  };

  return (
    <div className="rounded-3xl border-2 border-[#B6D4EE] bg-white p-5 space-y-4">
      <div>
        <h2 className="text-xl font-bold text-[#0F172A]">
          Quer deixar um recado em áudio? (Opcional)
        </h2>
        <p className="mt-1 text-base font-medium text-[#334155]">
          Conte como foi o treino ou se sentiu algum desconforto (até{' '}
          {MAX_VOICE_NOTE_SECONDS} segundos).
        </p>
      </div>

      {errorMessage && (
        <p
          role="alert"
          className="rounded-2xl border-2 border-[#9C0D38] bg-[#FCE7EE] p-3 text-base font-semibold text-[#9C0D38]"
        >
          {errorMessage}
        </p>
      )}

      {status === 'idle' && (
        <button
          type="button"
          onClick={() => void startRecording()}
          className="flex min-h-[60px] w-full items-center justify-center gap-3 rounded-2xl border-2 border-[#19297C] bg-[#E8EEFC] px-5 text-xl font-bold text-[#19297C] hover:bg-[#19297C] hover:text-white"
        >
          <Mic className="h-6 w-6" aria-hidden="true" />
          Gravar recado de voz
        </button>
      )}

      {status === 'recording' && (
        <div className="space-y-3 rounded-2xl border-2 border-[#9C0D38] bg-[#FCE7EE] p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-lg font-bold text-[#9C0D38]">
              <span className="h-3.5 w-3.5 animate-pulse rounded-full bg-[#9C0D38]" />
              Gravando áudio...
            </span>
            <span className="text-2xl font-extrabold tabular-nums text-[#9C0D38]">
              00:{String(elapsedSec).padStart(2, '0')} / 00:
              {String(MAX_VOICE_NOTE_SECONDS).padStart(2, '0')}
            </span>
          </div>
          <button
            type="button"
            onClick={stopRecording}
            className="flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl bg-[#9C0D38] px-5 text-xl font-bold text-white hover:bg-[#7D0A2C]"
          >
            <Square className="h-5 w-5 fill-current" aria-hidden="true" />
            Parar gravação
          </button>
        </div>
      )}

      {status === 'recorded' && recorded && (
        <div className="space-y-3 rounded-2xl border-2 border-[#2C633F] bg-[#E6F4EA] p-4">
          <p className="text-lg font-bold text-[#2C633F]">
            ✓ Recado gravado ({recorded.durationSeconds}s)
          </p>
          <audio
            controls
            src={base64ToDataUrl(recorded.audioBase64, recorded.mimeType)}
            className="w-full"
          />
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => void startRecording()}
              className="flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border-2 border-[#2C633F] bg-white px-3 text-base font-bold text-[#2C633F] hover:bg-[#E6F4EA]"
            >
              <RotateCcw className="h-5 w-5" aria-hidden="true" />
              Gravar de novo
            </button>
            <button
              type="button"
              onClick={handleDelete}
              className="flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border-2 border-[#9C0D38] bg-white px-3 text-base font-bold text-[#9C0D38] hover:bg-[#FCE7EE]"
            >
              <Trash2 className="h-5 w-5" aria-hidden="true" />
              Apagar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
