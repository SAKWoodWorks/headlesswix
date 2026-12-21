import { createClient, OAuthStrategy } from '@wix/sdk';
import type { Promotion } from './promotions';

// NoticeBar belongs to Headless Business, separate from the storefront.
const noticeClient = createClient({
  auth: OAuthStrategy({ clientId: '87c1cf8d-75c2-48b1-8ba4-35a046058fdb' }),
});
type Notice = Pick<Promotion, 'title' | 'titleEn' | 'titleRu' | 'linkUrl' | 'active' | 'startDate' | 'endDate'> & {
  sortOrder?: number;
};

export async function readNotices() {
  const notices: Notice[] = [];
  for (let offset = 0; ; offset += 100) {
    const response = await noticeClient.fetchWithAuth('https://www.wixapis.com/wix-data/v2/items/query', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        dataCollectionId: 'NoticeBar',
        query: { filter: { active: true }, paging: { limit: 100, offset } },
      }),
    });
    if (!response.ok) throw new Error('NoticeBar query failed: ' + response.status);
    const { dataItems }: { dataItems: { data: Notice }[] } = await response.json();
    notices.push(...dataItems.map(item => item.data));
    if (dataItems.length < 100) break;
  }
  return notices.sort((a,b) => (a.sortOrder ?? Infinity) - (b.sortOrder ?? Infinity));
}
