import type { Message, MessageTone } from 'src/types/game';

export interface NextMessage {
  message: Message;
  messageId: number;
}

export function createMessage(
  previousId: number,
  tone: MessageTone,
  text: string,
): NextMessage {
  const id = previousId + 1;

  return {
    message: { id, tone, text },
    messageId: id,
  };
}
