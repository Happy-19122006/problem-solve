// Content script for Chrome extension
// This script runs on Google search pages

console.log('Happy Solutions Chrome Extension loaded on Google');

// Listen for messages from the extension
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'extractGoogleResults') {
        const results = extractGoogleSearchResults();
        sendResponse(results);
    }
    
    if (request.action === 'copyGoogleAnswer') {
        const answer = copyGoogleAnswer();
        sendResponse(answer);
    }
});

// Copy Google Answer to Clipboard
function copyGoogleAnswer() {
    try {
        // Extract the main answer from Google
        let answerText = '';
        
        // Get featured snippet
        const featuredSnippet = document.querySelector('.g .hgKElc, .g .kno-rdesc span');
        if (featuredSnippet) {
            answerText += featuredSnippet.textContent.trim() + '\n\n';
        }
        
        // Get answer box
        const answerBox = document.querySelector('.g .VwiC3b, .g .s3v9rd, .g .st');
        if (answerBox) {
            answerText += answerBox.textContent.trim() + '\n\n';
        }
        
        // Get web results
        const webResults = document.querySelectorAll('.g, .tF2Cxc, .yuRUbf');
        if (webResults.length > 0) {
            answerText += 'Additional Information:\n';
            webResults.forEach((result, index) => {
                if (index >= 3) return;
                
                const titleElement = result.querySelector('h3, .DKV0Md, .LC20lb');
                const snippetElement = result.querySelector('.VwiC3b, .s3v9rd, .st');
                
                if (titleElement) {
                    answerText += `${index + 1}. ${titleElement.textContent.trim()}\n`;
                    if (snippetElement) {
                        answerText += `   ${snippetElement.textContent.trim()}\n\n`;
                    }
                }
            });
        }
        
        // Copy to clipboard
        navigator.clipboard.writeText(answerText).then(() => {
            console.log('Google answer copied to clipboard');
        });
        
        return answerText;
        
    } catch (error) {
        console.log('Error copying Google answer:', error);
        return '';
    }
}

// Extract Google search results
function extractGoogleSearchResults() {
    const results = {
        answerBox: null,
        webResults: [],
        images: [],
        featuredSnippet: null
    };
    
    try {
        // Extract Google Answer Box (Featured Snippet)
        const answerBox = document.querySelector('.g .VwiC3b, .g .s3v9rd, .g .st, .g .hgKElc');
        if (answerBox) {
            results.answerBox = {
                text: answerBox.textContent.trim(),
                source: 'Google Answer Box'
            };
        }
        
        // Extract Featured Snippet
        const featuredSnippet = document.querySelector('.g .hgKElc, .g .kno-rdesc span');
        if (featuredSnippet) {
            results.featuredSnippet = {
                text: featuredSnippet.textContent.trim(),
                source: 'Google Featured Snippet'
            };
        }
        
        // Extract Web Results
        const searchResults = document.querySelectorAll('.g, .tF2Cxc, .yuRUbf');
        searchResults.forEach((resultItem, index) => {
            if (index >= 10) return;
            
            const titleElement = resultItem.querySelector('h3, .DKV0Md, .LC20lb');
            const linkElement = resultItem.querySelector('a');
            const snippetElement = resultItem.querySelector('.VwiC3b, .s3v9rd, .st');
            
            if (titleElement && linkElement) {
                const title = titleElement.textContent.trim();
                const link = linkElement.href;
                const snippet = snippetElement ? snippetElement.textContent.trim() : '';
                
                if (title && link && !link.includes('google.com/search')) {
                    results.webResults.push({
                        title: title,
                        snippet: snippet || 'Information from Google search',
                        link: link,
                        source: extractDomain(link),
                        type: 'web'
                    });
                }
            }
        });
        
        // Extract Images
        const imageElements = document.querySelectorAll('img[src*="http"]');
        imageElements.forEach((img, index) => {
            if (index >= 6) return;
            
            const src = img.src;
            const alt = img.alt || 'Google search image';
            
            if (src && !src.includes('google.com') && !src.includes('data:')) {
                results.images.push({
                    src: src,
                    alt: alt,
                    title: alt
                });
            }
        });
        
    } catch (error) {
        console.log('Error extracting Google results:', error);
    }
    
    return results;
}

// Extract domain from URL
function extractDomain(url) {
    try {
        const domain = new URL(url).hostname;
        return domain.replace('www.', '');
    } catch (error) {
        return 'Web Source';
    }
}

// Auto-extract results when page loads
window.addEventListener('load', () => {
    setTimeout(() => {
        const results = extractGoogleSearchResults();
        // Send results to background script
        chrome.runtime.sendMessage({
            action: 'googleResultsExtracted',
            results: results
        });
    }, 2000);
});
