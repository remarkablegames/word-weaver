import { createMessage } from './messages';

describe('createMessage', () => {
  it('increments the message id and wraps the tone and text', () => {
    const first = createMessage(0, 'info', 'Ready');
    expect(first).toEqual({
      message: { id: 1, tone: 'info', text: 'Ready' },
      messageId: 1,
    });

    const second = createMessage(first.messageId, 'success', 'Woven');
    expect(second).toEqual({
      message: { id: 2, tone: 'success', text: 'Woven' },
      messageId: 2,
    });
  });
});
