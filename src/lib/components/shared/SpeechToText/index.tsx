import { Space } from 'antd';
import { Mic, MicOff } from 'lucide-react';
import { useEffect } from 'react';
import SpeechRecognition, {
  useSpeechRecognition,
} from 'react-speech-recognition';
import { NotiBase } from '@/lib/components/shared/NotiBase';

interface SpeechToTextProps {
  onTranscriptChange: (text: string) => void;
  onListeningChange?: (isListening: boolean) => void;
}

export const SpeechToText = ({
  onTranscriptChange,
  onListeningChange,
}: SpeechToTextProps) => {
  const { transcript, listening, browserSupportsSpeechRecognition } =
    useSpeechRecognition();

  useEffect(() => {
    if (!browserSupportsSpeechRecognition) {
      NotiBase(
        'error',
        'Ghi âm giọng nói không được hỗ trợ',
        undefined,
        'Trình duyệt của bạn không hỗ trợ ghi âm giọng nói. Vui lòng sử dụng trình duyệt khác.'
      );
    }
  }, [browserSupportsSpeechRecognition]);

  useEffect(() => {
    if (transcript) {
      console.log('transcript', transcript);
      onTranscriptChange(
        transcript
          .replace(/\s*(xẹt|xoẹt|xuyệt)\s*,?\s*/g, '/') // Thay thế tất cả cách đọc "xẹt"
          .replace(/\.$/, '') // Xóa dấu chấm ở cuối câu
      );
    }
  }, [transcript]);

  useEffect(() => {
    onListeningChange?.(listening);
  }, [listening, onListeningChange]);

  return listening ? (
    <MicOff
      size={18}
      style={{
        cursor: 'pointer',
      }}
      onClick={SpeechRecognition.stopListening}
    />
  ) : (
    <Space>
      <Mic
        size={18}
        style={{
          color: '#202b35',
          cursor: 'pointer',
        }}
        onClick={() =>
          SpeechRecognition.startListening({
            language: 'vi-VN',
          })
        }
      />
    </Space>
  );
};
