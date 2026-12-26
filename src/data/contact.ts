export const branches = [
  {
    "name": "PATHUM THANI",
    "title": "สาขาปทุมธานี",
    "address": "39/4 ซอยตะวันออก 26 หมู่ 5 ต.คลองสี่ อ.คลองหลวง จ.ปทุมธานี 12120",
    "phone": "099 712 1071"
  },
  {
    "name": "CHANTHABURI",
    "title": "สาขาจันทบุรี",
    "address": "16/7 ถ.สายตรอกนอง ต.ขลุง อ.ขลุง จ.จันทบุรี 22110",
    "phone": "095 954 4149"
  },
  {
    "name": "CHIANG MAI",
    "title": "สาขาเชียงใหม่",
    "address": "411 หมู่ 4 ต.สันทรายน้อย อ.สันทราย จ.เชียงใหม่ 50210",
    "phone": "052 005 596"
  }
] as const;

export const phoneLink = (phone: string) => 'tel:' + phone.replace(/\s/g, '');
export const salesBranch = branches[0];
export const contact = {
  email: 'info@sakww.com',
  line: 'https://line.me/R/ti/p/%40sakww',
  lineSocial: 'https://lin.ee/EKnbnbq',
  facebook: 'https://shorturl.sakww.com/fb',
  shopee: 'https://shorturl.sakww.com/sp',
  lazada: 'https://shorturl.sakww.com/lzd',
};
