const { chromium } = require('playwright');

(async () => {
    console.log('Attempting to connect to Chrome at http://127.0.0.1:9222...');
    
    let browser;
    try {
        browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
    } catch (e) {
        console.error('\x1b[31m%s\x1b[0m', '❌ CONNECTION ERROR:');
        console.error(e.message);
        return;
    }

    const context = browser.contexts()[0];
    let page = context.pages().find(p => p.url().includes('youtube.com'));
    
    if (!page) {
        page = await context.newPage();
        await page.goto('https://www.youtube.com/feed/channels');
    } else {
        await page.bringToFront();
        if (!page.url().includes('/feed/channels')) {
            await page.goto('https://www.youtube.com/feed/channels');
        }
    }

    console.log('\x1b[32m%s\x1b[0m', '✅ SUCCESSFULLY CONNECTED!');

    const skipKeywords = [''];

    async function processChannels() {
        console.log('Searching for subscribed channels...');
        
        while (true) {
            const channelSelector = 'ytd-channel-renderer';
            await page.waitForSelector(channelSelector, { timeout: 10000 }).catch(() => null);
            
            const channels = await page.$$(channelSelector);
            let removedAny = false;

            if (channels.length === 0) {
                console.log('No channels found on screen.');
                break;
            }

            for (const channel of channels) {
                const nameElement = await channel.$('#text.ytd-channel-name');
                const name = await nameElement?.innerText().catch(() => '');

                if (!name) continue;

                const shouldSkip = skipKeywords.some(kw => name.toLowerCase().includes(kw.toLowerCase()));
                if (shouldSkip) {
                    console.log(`\x1b[36m[Kept]\x1b[0m ${name}`);
                    continue;
                }

                const subBtnSelector = '#notification-preference-button > ytd-subscription-notification-toggle-button-renderer-next > yt-button-shape > button';
                const subBtn = await channel.$(subBtnSelector);

                if (subBtn) {
                    const btnText = await subBtn.innerText();
                    
                    if (btnText.includes('Inscrever-se') || btnText.includes('Subscribe')) {
                        console.log(`\x1b[33m[Already removed]\x1b[0m ${name}`);
                        continue;
                    }

                    console.log(`\x1b[31m[Removing]\x1b[0m ${name}`);
                    
                    try {
                        await subBtn.click();
                        await page.waitForTimeout(600);

                        const cancelItemSelector = 'ytd-menu-service-item-renderer:has-text("Cancelar inscrição"), ytd-menu-service-item-renderer:has-text("Unsubscribe")';
                        const cancelItem = await page.waitForSelector(cancelItemSelector, { timeout: 3000 }).catch(() => null);

                        if (cancelItem) {
                            await cancelItem.click();
                            
                            const confirmBtn = await page.waitForSelector('yt-button-renderer#confirm-button button', { timeout: 2000 }).catch(() => null);
                            if (confirmBtn) {
                                await confirmBtn.click();
                            }
                            
                            removedAny = true;
                            await page.waitForTimeout(2000);
                        } else {
                            await page.keyboard.press('Escape');
                        }
                    } catch (e) {
                        console.log(`Error processing ${name}: ${e.message}`);
                    }
                }
            }

            console.log('Scrolling to load more...');
            await page.evaluate(() => window.scrollBy(0, 1000));
            await page.waitForTimeout(3000);
            
            const nextCount = (await page.$$(channelSelector)).length;
            if (!removedAny && nextCount <= channels.length) {
                console.log('Reached end of removable list on this screen.');
            }
        }
    }

    await processChannels();
    console.log('\x1b[32m%s\x1b[0m', '🎉 Process finished!');
})();





