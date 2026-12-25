import mongoose from 'mongoose';
import { Collection } from '../models/Collection.model.js';
import { Coupon } from '../models/Coupon.model.js';
import { Faq } from '../models/Faq.model.js';
import { Product } from '../models/Product.model.js';

let kbCache = {
  expiresAt: 0,
  products: [],
  faqs: [],
  coupons: [],
  collections: [],
};

const KB_TTL_MS = 60_000;

async function getKnowledgeBase() {
  if (kbCache.expiresAt > Date.now()) {
    return kbCache;
  }

  if (mongoose.connection.readyState !== 1) {
    return { products: [], faqs: [], coupons: [], collections: [] };
  }

  const [products, faqs, coupons, collections] = await Promise.all([
    Product.find({ isPublished: true })
      .select('title slug description price mrp imageUrl ageGroup formatLabel collections')
      .populate('collections', 'name slug')
      .sort({ order: 1, createdAt: -1 })
      .limit(100)
      .lean(),
    Faq.find({ isPublished: true })
      .select('question answer')
      .sort({ order: 1 })
      .limit(50)
      .lean(),
    Coupon.find({ isActive: true })
      .select('code title discountType discountValue minOrderAmount expiresAt')
      .limit(20)
      .lean(),
    Collection.find({ isPublished: true })
      .select('name slug description')
      .limit(30)
      .lean(),
  ]);

  const now = Date.now();
  const activeCoupons = coupons.filter(
    (c) => !c.expiresAt || new Date(c.expiresAt).getTime() > now
  );

  kbCache = {
    expiresAt: now + KB_TTL_MS,
    products,
    faqs,
    coupons: activeCoupons,
    collections,
  };

  return kbCache;
}

function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
}

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'are', 'you', 'your', 'with', 'from', 'that', 'this',
  'what', 'how', 'can', 'will', 'have', 'has', 'any', 'give', 'tell', 'show',
  'hai', 'kya', 'kaun', 'kaise', 'kuch', 'mera', 'meri', 'mujhe', 'bhi', 'ko',
  'ka', 'ki', 'ke', 'se', 'me', 'mein', 'par', 'pe', 'ek', 'aur', 'nahi',
  'do', 'de', 'diya', 'hoga', 'mil', 'raha', 'chahiye', 'please', 'pls', 'hi',
  'hello', 'hey', 'bro', 'bhai',
]);

function serializeProductCard(p) {
  return {
    id: String(p._id),
    title: p.title,
    slug: p.slug,
    price: p.price ?? 0,
    mrp: p.mrp ?? 0,
    imageUrl: p.imageUrl || '',
    ageGroup: p.ageGroup || '2-5',
    href: `/products/${p.slug}`,
  };
}

function isHinglish(query) {
  return /\b(kya|kaun|kaise|kitna|kitne|hai|hain|nahi|kuch|mera|meri|mujhe|bhi|chahiye|banao|dikhao|batao|milega|hoga|sasta|saal|bhai|bro|apna|karni|karna|wala|mein|par|ek|aur)\b/.test(
    query
  );
}

export async function askAssistant(req, res, next) {
  try {
    const rawQuery =
      typeof req.body?.question === 'string'
        ? req.body.question.trim().slice(0, 240)
        : '';

    if (!rawQuery) {
      return res.status(400).json({
        success: false,
        message: 'Please type a question.',
      });
    }

    const q = rawQuery.toLowerCase();
    const hinglish = isHinglish(q);
    const tokens = tokenize(q);
    const kb = await getKnowledgeBase();

    // 1. Greeting
    if (/^(hi|hello|hey|namaste|hii|yo|good morning|good evening)\b/.test(q) && tokens.length <= 2) {
      return res.status(200).json({
        success: true,
        reply: hinglish
          ? 'Hi! Main Kagaz Helper hoon 😊 Aap mujhse activity packs, prices, active coupons, bundles ya PDF download ke baare me pooch sakte hain!'
          : "Hi! I'm Kagaz Helper 😊 Ask me anything about activity packs, prices, active coupons, bundles, or PDF downloads!",
        products: kb.products.slice(0, 2).map(serializeProductCard),
        links: [
          { label: 'Build a Bundle', href: '/bundles' },
          { label: 'My Downloads', href: '/account' },
        ],
      });
    }

    // 2. Coupons / Discount / Offer
    if (/(coupon|coupan|discount|offer|code|promo|sale|sasta|off\b)/.test(q)) {
      if (kb.coupons.length === 0) {
        return res.status(200).json({
          success: true,
          reply: hinglish
            ? 'Abhi koi active coupon code live nahi hai, lekin hamare packs par already best discounted price chal raha hai!'
            : 'There are no active coupon codes right now, but our activity packs are already priced with great savings!',
          products: kb.products.slice(0, 3).map(serializeProductCard),
          links: [{ label: 'Build a Bundle', href: '/bundles' }],
        });
      }

      const listText = kb.coupons
        .map((c) => {
          const val =
            c.discountType === 'percent'
              ? `${c.discountValue}% off`
              : `₹${c.discountValue} off`;
          const min = c.minOrderAmount > 0 ? ` (min order ₹${c.minOrderAmount})` : '';
          return `• ${c.code}: ${val}${min}`;
        })
        .join('\n');

      return res.status(200).json({
        success: true,
        reply: hinglish
          ? `Ye active coupon codes aap Cart Drawer me 1-tap me apply kar sakte hain:\n${listText}`
          : `You can apply these active coupon codes in the Cart Drawer with 1 tap:\n${listText}`,
        products: [],
        links: [{ label: 'Build a Bundle', href: '/bundles' }],
      });
    }

    // 3. PDF Download / Payment / Order / Account / Login
    if (/(download|pdf|email|gmail|login|account|order|receipt|library|payment|buy|pay|print)/.test(q)) {
      return res.status(200).json({
        success: true,
        reply: hinglish
          ? 'Payment complete hote hi aapke Gmail par PDF download link automatically chala jata hai! Aur aap kabhi bhi My Account (/account) me Gmail OTP se login karke saare purchased PDFs fir se download kar sakte hain.'
          : 'Right after payment, your PDF download links are automatically emailed to you! You can also log in anytime at My Account (/account) with your email OTP to re-download all your purchased PDFs.',
        products: [],
        links: [
          { label: 'My Account & Downloads', href: '/account' },
          { label: 'Contact Support', href: '/contact' },
        ],
      });
    }

    // 4. Refund / Help / Contact
    if (/(refund|return|cancel|contact|support|help|issue|problem)/.test(q)) {
      return res.status(200).json({
        success: true,
        reply: hinglish
          ? 'Kisi bhi order ya download issue ke liye hume support@kagazgully.com par email karein ya Contact Us page dekhein. Hum 24 hours ke andar help karte hain!'
          : 'For any order or download help, email us at support@kagazgully.com or visit our Contact Us page. We reply within 24 hours!',
        products: [],
        links: [
          { label: 'Contact Us', href: '/contact' },
          { label: 'Refund Policy', href: '/refund-policy' },
        ],
      });
    }

    // 5. Bundle builder
    if (/(bundle|combo|pack of|all pack|banao|build)/.test(q)) {
      return res.status(200).json({
        success: true,
        reply: hinglish
          ? `Abhi hamare paas ${kb.products.length} printable packs live hain! Aap "Build Your Bundle" page par apni pasand ke packs choose karke ek saath cart me add kar sakte hain.`
          : `We currently have ${kb.products.length} printable packs available! Pick your favorites on the Build Your Bundle page and add them all to your cart at once.`,
        products: kb.products.slice(0, 3).map(serializeProductCard),
        links: [{ label: 'Open Bundle Builder', href: '/bundles' }],
      });
    }

    // 6. Score FAQs from database
    let bestFaq = null;
    let bestFaqScore = 0;
    for (const faq of kb.faqs) {
      const hay = `${faq.question} ${faq.answer}`.toLowerCase();
      let score = 0;
      for (const t of tokens) {
        if (faq.question.toLowerCase().includes(t)) score += 3;
        else if (hay.includes(t)) score += 1;
      }
      if (score > bestFaqScore) {
        bestFaqScore = score;
        bestFaq = faq;
      }
    }

    // 7. Score Products from database (title, description, ageGroup, collections)
    const scoredProducts = kb.products
      .map((p) => {
        const colNames = (p.collections || []).map((c) => c.name || '').join(' ');
        const hay = `${p.title} ${p.description} ${colNames} ages ${p.ageGroup}`.toLowerCase();
        let score = 0;
        for (const t of tokens) {
          if (p.title.toLowerCase().includes(t)) score += 5;
          else if (colNames.toLowerCase().includes(t)) score += 3;
          else if (hay.includes(t)) score += 1;
        }
        // Bonus if user mentions age digit
        const ageMatch = q.match(/\b([2-6])\b/);
        if (ageMatch && String(p.ageGroup || '').includes(ageMatch[1])) {
          score += 3;
        }
        return { p, score };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    // 8. Price / Cheapest / All packs query
    if (/(price|cost|rate|kitna|kitne|cheap|under|list|sab|all)/.test(q) && scoredProducts.length === 0) {
      const sorted = [...kb.products].sort((a, b) => (a.price || 0) - (b.price || 0));
      const minPrice = sorted[0]?.price ?? 0;
      return res.status(200).json({
        success: true,
        reply:
          kb.products.length > 0
            ? hinglish
              ? `Hamare printable activity packs ₹${minPrice} se start hote hain! Niche kuch popular packs hain:`
              : `Our printable activity packs start at ₹${minPrice}! Here are some popular options:`
            : hinglish
              ? 'Abhi products load nahi hue hain, kripya thodi der baad try karein.'
              : 'No products are available right now. Please check back shortly.',
        products: sorted.slice(0, 3).map(serializeProductCard),
        links: [{ label: 'View Bundle Builder', href: '/bundles' }],
      });
    }

    if (bestFaq && bestFaqScore >= 3 && (scoredProducts.length === 0 || bestFaqScore >= scoredProducts[0].score)) {
      return res.status(200).json({
        success: true,
        reply: `${bestFaq.answer}`,
        products: scoredProducts.slice(0, 2).map((x) => serializeProductCard(x.p)),
        links: [{ label: 'View All Packs', href: '/bundles' }],
      });
    }

    if (scoredProducts.length > 0) {
      return res.status(200).json({
        success: true,
        reply: hinglish
          ? `Aapke sawaal ke hisab se mujhe ye ${scoredProducts.length === 1 ? 'pack' : 'packs'} mile:`
          : `Here ${scoredProducts.length === 1 ? 'is the pack' : 'are the packs'} matching your question:`,
        products: scoredProducts.map((x) => serializeProductCard(x.p)),
        links: [{ label: 'Build a Bundle', href: '/bundles' }],
      });
    }

    // 9. Strict grounded fallback — never hallucinate outside DB!
    return res.status(200).json({
      success: true,
      reply: hinglish
        ? 'Mujhe apne database me iska exact answer nahi mila. Aap packs, price, age group, coupons, bundle ya PDF download ke baare me pooch sakte hain — ya direct support@kagazgully.com par contact karein!'
        : "I couldn't find an exact answer in our store database. Try asking about activity packs, prices, age groups, coupons, bundles, or PDF downloads — or email support@kagazgully.com!",
      products: kb.products.slice(0, 2).map(serializeProductCard),
      links: [
        { label: 'Contact Support', href: '/contact' },
        { label: 'Build a Bundle', href: '/bundles' },
      ],
    });
  } catch (error) {
    return next(error);
  }
}
