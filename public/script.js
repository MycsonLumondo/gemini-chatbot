document.addEventListener('DOMContentLoaded', () => {
    const themeToggle = document.getElementById('theme-toggle');
    const body = document.body;

    // Function to apply the saved theme on page load
    const applySavedTheme = () => {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'dark') {
            body.classList.add('dark-mode');
            themeToggle.textContent = 'Switch to Light Mode';
        } else {
            body.classList.remove('dark-mode');
            themeToggle.textContent = 'Switch to Dark Mode';
        }
    };

    // Theme toggle event listener
    themeToggle.addEventListener('click', () => {
        body.classList.toggle('dark-mode');
        // Save the user's preference to localStorage
        if (body.classList.contains('dark-mode')) {
            localStorage.setItem('theme', 'dark');
            themeToggle.textContent = 'Switch to Light Mode';
        } else {
            localStorage.setItem('theme', 'light');
            themeToggle.textContent = 'Switch to Dark Mode';
        }
    });

    // Apply the theme when the page loads
    applySavedTheme();
});

const chatForm = document.getElementById('chat-form');
const userInput = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

let conversation = [];

// Function to format bot responses
function formatMessage(text) {
    // Convert bold syntax **text** to <strong>text</strong>
    let formattedText = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

    // Convert newline characters to <br> tags for rendering line breaks
    formattedText = formattedText.replace(/\n/g, '<br>');

    // Convert numbered lists
    formattedText = formattedText.replace(/(\d+\. \s.*?(<br>|$))/g, '<li>$1</li>');
    if (formattedText.includes('<li>')) {
        formattedText = '<ol>' + formattedText.replace(/<br>/g, '') + '</ol>';
        // Clean up list formatting
        formattedText = formattedText.replace(/<\/li>(\s*<br\s*\/?>\s*)*<ol>/g, '</ol></li>');
        formattedText = formattedText.replace(/<\/ol>(\s*<br\s*\/?>\s*)*<li>/g, '<li>');
    }
    
    return formattedText;
}


chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const userMessage = userInput.value.trim();

    if (!userMessage) {
        return;
    }

    // Add user message to conversation and display it
    conversation.push({ role: 'user', text: userMessage });
    appendMessage('user', userMessage);
    userInput.value = '';

    // Show "Thinking..." message
    const thinkingMessage = appendMessage('bot', 'Thinking...');

    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ conversation }),
        });

        if (!response.ok) {
            throw new Error('Failed to get response from server.');
        }

        const data = await response.json();

        if (data && data.result) {
            const formattedResponse = formatMessage(data.result);
            // Replace "Thinking..." with the actual formatted response
            thinkingMessage.innerHTML = formattedResponse;
            // Add AI response to conversation
            conversation.push({ role: 'model', text: data.result });
        } else {
            thinkingMessage.textContent = 'Sorry, no response received.';
        }
    } catch (error) {
        console.error('Error:', error);
        thinkingMessage.textContent = 'Failed to get response from server.';
    }
});

function appendMessage(role, text) {
    const messageElement = document.createElement('div');
    // Use 'model' for class if role is 'bot' to match CSS
    const roleClass = role === 'bot' ? 'bot' : 'user';
    messageElement.classList.add('message', `${roleClass}-message`);

    if (role === 'bot') {
        messageElement.innerHTML = text; // Use innerHTML for bot messages to render formatting
    } else {
        messageElement.textContent = text; // Use textContent for user messages for security
    }
    
    chatBox.appendChild(messageElement);
    chatBox.scrollTop = chatBox.scrollHeight;
    return messageElement;
}
