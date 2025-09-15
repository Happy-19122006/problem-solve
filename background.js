// Background script for Chrome extension
// This script manages communication between content scripts and the website

console.log('Happy Solutions Chrome Extension background script loaded');

// Listen for messages from content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'googleResultsExtracted') {
        // Store the extracted results
        chrome.storage.local.set({
            googleResults: request.results,
            timestamp: Date.now()
        });
        
        // Notify the website that results are ready
        chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
            if (tabs[0]) {
                chrome.tabs.sendMessage(tabs[0].id, {
                    action: 'googleResultsReady',
                    results: request.results
                });
            }
        });
    }
    
    if (request.action === 'googleAnswerCopied') {
        // Store the copied answer
        chrome.storage.local.set({
            googleAnswer: request.answer,
            timestamp: Date.now()
        });
        
        // Notify the website that answer is ready
        chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
            if (tabs[0]) {
                chrome.tabs.sendMessage(tabs[0].id, {
                    action: 'googleAnswerReady',
                    answer: request.answer
                });
            }
        });
    }
});

// Listen for tab updates to detect Google searches
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.status === 'complete' && tab.url && tab.url.includes('google.com/search')) {
        // Inject content script to extract results
        chrome.scripting.executeScript({
            target: { tabId: tabId },
            files: ['content.js']
        });
    }
});

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'copyGoogleAnswer') {
        // Find the Google search tab
        chrome.tabs.query({url: '*://www.google.com/search*'}, (tabs) => {
            if (tabs.length > 0) {
                // Send message to content script to copy answer
                chrome.tabs.sendMessage(tabs[0].id, {
                    action: 'copyGoogleAnswer'
                }, (response) => {
                    if (response) {
                        // Store the copied answer
                        chrome.storage.local.set({
                            googleAnswer: response,
                            timestamp: Date.now()
                        });
                        
                        sendResponse(response);
                    }
                });
            } else {
                sendResponse('');
            }
        });
    }
});
