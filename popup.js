// Popup script for Chrome extension

document.addEventListener('DOMContentLoaded', () => {
    const searchGoogleBtn = document.getElementById('searchGoogle');
    const extractResultsBtn = document.getElementById('extractResults');
    const openWebsiteBtn = document.getElementById('openWebsite');
    
    // Search Google button
    searchGoogleBtn.addEventListener('click', () => {
        chrome.tabs.create({
            url: 'https://www.google.com/search?q=happy+solutions+ai'
        });
    });
    
    // Extract results button
    extractResultsBtn.addEventListener('click', () => {
        chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
            if (tabs[0] && tabs[0].url.includes('google.com/search')) {
                chrome.tabs.sendMessage(tabs[0].id, {
                    action: 'extractGoogleResults'
                }, (response) => {
                    if (response) {
                        // Store results
                        chrome.storage.local.set({
                            googleResults: response,
                            timestamp: Date.now()
                        });
                        
                        // Show success message
                        extractResultsBtn.textContent = '✅ Results Extracted!';
                        setTimeout(() => {
                            extractResultsBtn.textContent = '📋 Extract Results';
                        }, 2000);
                    }
                });
            } else {
                alert('Please open a Google search page first!');
            }
        });
    });
    
    // Open website button
    openWebsiteBtn.addEventListener('click', () => {
        chrome.tabs.create({
            url: chrome.runtime.getURL('index.html')
        });
    });
    
    // Copy Google Answer button
    const copyAnswerBtn = document.createElement('button');
    copyAnswerBtn.className = 'button';
    copyAnswerBtn.textContent = '📋 Copy Google Answer';
    copyAnswerBtn.id = 'copyAnswer';
    
    // Insert before open website button
    openWebsiteBtn.parentNode.insertBefore(copyAnswerBtn, openWebsiteBtn);
    
    // Copy answer button
    copyAnswerBtn.addEventListener('click', () => {
        chrome.tabs.query({url: '*://www.google.com/search*'}, (tabs) => {
            if (tabs.length > 0) {
                chrome.tabs.sendMessage(tabs[0].id, {
                    action: 'copyGoogleAnswer'
                }, (response) => {
                    if (response) {
                        // Store the copied answer
                        chrome.storage.local.set({
                            googleAnswer: response,
                            timestamp: Date.now()
                        });
                        
                        // Show success message
                        copyAnswerBtn.textContent = '✅ Answer Copied!';
                        setTimeout(() => {
                            copyAnswerBtn.textContent = '📋 Copy Google Answer';
                        }, 2000);
                    }
                });
            } else {
                alert('Please open a Google search page first!');
            }
        });
    });
});
