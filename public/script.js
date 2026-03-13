const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

// To store the conversation history for context
let conversationHistory = [];

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) {
    return;
  }

  // Add user message to the UI
  appendMessage('user', userMessage);
  input.value = '';

  // Add user message to the conversation history
  conversationHistory.push({ role: 'user', text: userMessage });

  // Create a placeholder for the bot's response and show the animation
  const thinkingMessageElement = appendMessage('bot', '');
  thinkingMessageElement.innerHTML = `<div class="water-tank"><div class="water"></div></div>`;

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        conversation: conversationHistory,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      const errorMessage = errorData?.message || 'Failed to get response from server.';
      thinkingMessageElement.textContent = errorMessage;
      // On failure, remove the last user message from history to allow for a clean retry
      conversationHistory.pop();
      return;
    }

    const data = await response.json();

    if (data && data.result) {
      // Use marked.parse to render markdown content from the AI response.
      // This converts markdown formatting (like lists, bolding) into HTML.
      thinkingMessageElement.innerHTML = marked.parse(data.result);
      // Add the AI's response to the conversation history
      conversationHistory.push({ role: 'model', text: data.result });
    } else {
      thinkingMessageElement.textContent = 'Sorry, no response received.';
      // If the request was successful but there's no result, remove the last user message
      conversationHistory.pop();
    }
  } catch (error) {
    console.error('Error during fetch:', error);
    thinkingMessageElement.textContent = 'Failed to get response from server.';
    // On network or other fetch errors, remove the last user message from history
    conversationHistory.pop();
  }
});

/**
 * Appends a message to the chat box.
 * @param {string} sender - The sender of the message ('user' or 'bot').
 * @param {string} text - The message text.
 * @returns {HTMLElement} The created message element.
 */
function appendMessage(sender, text) {
  const messageWrapper = document.createElement('div');
  messageWrapper.classList.add('message', sender);

  const messageElement = document.createElement('div');
  messageElement.classList.add('message-content');
  
  messageElement.textContent = text;
  
  messageWrapper.appendChild(messageElement);
  chatBox.appendChild(messageWrapper);
  
  chatBox.scrollTop = chatBox.scrollHeight;
  return messageElement;
}
