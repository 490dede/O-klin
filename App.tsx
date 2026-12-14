import { useCallback, useEffect, useRef, useState } from "react";
import heroMobile from "container:///mnt/data/src/assets/cf05a64eab63cdf2-image_20261211_133844.webp";
import heroDesktop from "container:///mnt/data/src/assets/d7ecea5e24c52863-image_20261211_133845.webp";
import sortingImg from "container:///mnt/data/src/assets/ec72223778bc3987-image_20261211_141312.webp";
import packageImg from "container:///mnt/data/src/assets/791f54e1cbb3b91f-image_20261211_141320.webp";
import paymentImg from "container:///mnt/data/src/assets/514e75af92f7fcd7-image_20261211_144120.webp";
import testiRina from "container:///mnt/data/src/assets/a2fb698307b2dfe1-image_20261211_150739.webp";
import testiDimas from "container:///mnt/data/src/assets/82822dad5611d286-image_20261211_150731.webp";
import testiSari from "container:///mnt/data/src/assets/0efa38c72e7be278-image_20261211_150732_1.webp";
import testiAulia from "container:///mnt/data/src/assets/3ce95d843c34d7fe-image_20261211_150732_2.webp";
import testiFajar from "container:///mnt/data/src/assets/6ab0fbb86eeeb5f9-image_20261211_150732.webp";
import testiNia from "container:///mnt/data/src/assets/a240a6fada4c1cc2-image_20261211_150737_1.webp";
import testiIntan from "container:///mnt/data/src/assets/9853cca936c66341-image_20261211_150737.webp";
import macCheeseImg from "container:///mnt/data/src/assets/61154996a7ca295f-image_20261211_144745.webp";

const OWNER_EMAIL = "adeali490@gmail.com";
const DEFAULT_PASSWORD_HASH = "1568ba585c8cb3397e9d4008f52ba4b109488b7f4cdb65557484d87ce4381786";
const WA_DEFAULT = "628XXXXXXXXX";

const IMAGE_OPTIONS = [
  { key: "hero-mobile", label: "Foto Hook 1", src: heroMobile },
  { key: "hero-desktop", label: "Foto Hook 2", src: heroDesktop },
  { key: "sorting", label: "Foto Sortir / Higienis", src: sortingImg },
  { key: "package", label: "Foto Paket", src: packageImg },
  { key: "payment", label: "Foto Pembayaran", src: paymentImg },
  { key: "mac-cheese", label: "Foto Makaroni", src: macCheeseImg },
  { key: "testi-rina", label: "Chat Rina", src: testiRina },
  { key: "testi-dimas", label: "Chat Dimas", src: testiDimas },
  { key: "testi-sari", label: "Chat Bu Sari", src: testiSari },
  { key: "testi-aulia", label: "Chat Aulia", src: testiAulia },
  { key: "testi-fajar", label: "Chat Fajar", src: testiFajar },
  { key: "testi-nia", label: "Chat Nia", src: testiNia },
  { key: "testi-intan", label: "Chat Intan", src: testiIntan },
];
function imgFor(key: string | undefined | null) {
  if (!key) return null;
  const found = IMAGE_OPTIONS.find((o) => o.key === key);
  if (found) return found.src;
  // field nama file: cocokkan nama sederhana
  const low = key.toLowerCase();
  if (low.includes("produk1") || low.includes("hero-mobile")) return heroMobile;
  if (low.includes("hero")) return heroDesktop;
  if (low.includes("sortir")) return sortingImg;
  if (low.includes("paket") || low.includes("package")) return packageImg;
  if (low.includes("bayar") || low.includes("payment")) return paymentImg;
  return null;
}
function formatPrice(v: number) { if (!v) return "Rp 0"; return `Rp ${v.toLocaleString("id-ID")}`; }
async function api(action: string, args: Record<string, unknown>) {
  const res = await fetch("actions", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action, args }) });
  const json = await res.json().catch(() => ({} as Record<string, unknown>));
  if (!res.ok || json.error) throw new Error(typeof json.error === "string" ? json.error : `Gagal (${res.status})`);
  return json.data;
}
async function sha256Hex(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
function youtubeHref(raw: string) {
  const v = (raw || "").trim(); if (!v) return "";
  if (/^https?:\/\//i.test(v)) return v;
  if (/^[A-Za-z0-9_-]{6,}$/.test(v)) return `https://www.youtube.com/watch?v=${v}`;
  return "";
}
function PriceWithStrikethrough({ price, originalPrice, className = "" }: { price: number; originalPrice?: number | null; className?: string }) {
  const showOriginal = originalPrice != null && Number(originalPrice) > 0;
  return (
    <span className={`inline-flex flex-wrap items-baseline gap-x-2 gap-y-1 ${className}`}>
      {showOriginal && <span className="italic line-through text-[#9A8B7A] [overflow-wrap:anywhere]">{formatPrice(Number(originalPrice))}</span>}
      <span className="font-extrabold [overflow-wrap:anywhere]">{formatPrice(price)}</span>
    </span>
  );
}
// Render teks dengan link markdown [label](url) + **tebal** + *miring*
function renderRich(text: string) {
  if (!text) return null;
  const parts = text.split(/(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*]+\*)/g).filter(Boolean);
  return parts.map((p, i) => {
    const m = p.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (m) return <a key={i} href={m[2]} target="_blank" rel="noopener" className="font-extrabold text-[var(--pink)] underline [overflow-wrap:anywhere]">{m[1]}</a>;
    if (p.startsWith("**") && p.endsWith("**")) return <strong key={i}>{p.slice(2, -2)}</strong>;
    if (p.startsWith("*") && p.endsWith("*") && p.length > 2) return <em key={i}>{p.slice(1, -1)}</em>;
    return <span key={i}>{p}</span>;
  });
}
function renderDescription(text: string) {
  if (!text) return null;
  const paragraphs = text.split(/\r?\n\s*\r?\n/).map((p) => p.replace(/^\s+|\s+$/g, "")).filter(Boolean);
  const list = paragraphs.length ? paragraphs : [text];
  return (
    <div className="space-y-4">
      {list.map((para, i) => {
        const lines = para.split(/\r?\n/);
        return (
          <p key={i} className="leading-relaxed">
            {lines.map((line, j) => (
              <span key={j}>
                {j > 0 && <br />}
                {renderRich(line)}
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
}
type TextStyle = { align: string; bold: boolean; italic: boolean; underline: boolean; font: string; size: number; lineHeight: number; letterSpacing: number };
const defaultStyle = (size: number): TextStyle => ({ align: "center", bold: true, italic: false, underline: false, font: "'Sour Gummy', cursive", size, lineHeight: 1.15, letterSpacing: 0 });
const defaultBodyStyle = (): TextStyle => ({ align: "center", bold: false, italic: false, underline: false, font: "'Nunito', sans-serif", size: 16, lineHeight: 1.6, letterSpacing: 0 });
function styleToCss(s: TextStyle): React.CSSProperties {
  return { textAlign: s.align as never, fontWeight: s.bold ? 800 : 600, fontStyle: s.italic ? "italic" : "normal", textDecoration: s.underline ? "underline" : "none", fontFamily: s.font, fontSize: s.size, lineHeight: s.lineHeight, letterSpacing: `${s.letterSpacing}px`, overflowWrap: "anywhere" as never };
}
type ItemStatus = "Tersedia" | "Sembunyikan" | "Tampil HABIS";
type ShopItem = { recordId: string | null; id: string; kind: "produk" | "banner"; name: string; price: number; originalPrice?: number | null; shortDesc: string; longDesc: string; gallery: string[]; youtube: string; status: ItemStatus; category: string };
type Promo = { recordId: string | null; id: string; title: string; desc: string; code: string; value: number; active: boolean };
type Testi = { name: string; note: string; image: string };
type SectionData = { title: string; desc: string; titleStyle: TextStyle; descStyle: TextStyle; bgColor: string; bgImage: string; overlay: number; gallery: string[]; youtube: string; card1Title: string; card1Desc: string; card2Title: string; card2Desc: string };
type Sections = { hook: SectionData; pain: SectionData; solusi: SectionData; testimoni: SectionData; social: SectionData; produk: SectionData; banner: SectionData; keranjang: SectionData; testimonials: Testi[] };
function makeSection(title: string, desc: string, size = 36): SectionData {
  return { title, desc, titleStyle: defaultStyle(size), descStyle: defaultBodyStyle(), bgColor: "#FFFFFF", bgImage: "", overlay: 0, gallery: [], youtube: "", card1Title: "", card1Desc: "", card2Title: "", card2Desc: "" };
}
const DEFAULT_SECTIONS: Sections = {
  hook: { ...makeSection("Laper? Ngemil Dulu Aja, Yuk!", "Di Kripzz, snack sehat tapi murah semua kumpul. Ada krupuk, kripik buah, makaroni, sampai brownies kering. Cocok buat stok dapur, temen belajar, atau temen nonton drakor. Kamu pesan, kami yang kirimin sampai depan rumah.", 52), gallery: ["hero-mobile", "hero-desktop"], bgColor: "#FFFFFF", youtube: "" },
  pain: { ...makeSection("Pernah Gini Juga Nggak Sih?", "Ngemil itu harusnya seneng, bukan was-was. Tapi jujur aja, ini yang sering bikin kita mikir 2x sebelum checkout snack online…", 36), bgColor: "#FFFFFF", card1Title: "Duh, Snack-nya Higienis Nggak Ya?", card1Desc: "Beli snack online tuh deg-degan. Kemasannya rapat nggak? Dibuatnya bersih nggak? Jangan sampai udah murah, eh malah melempem, kotor, atau bikin perut nggak enak. Apalagi buat anak & keluarga di rumah.", card2Title: "Paketnya Aman Sampai Rumah Nggak Ya?", card2Desc: "Udah semangat checkout, eh paket datang penyok, isinya remuk, atau malah nyasar. Belum lagi ribet harus keluar rumah, nunggu kurir, dan nggak tahu paketnya dipacking beneran aman apa nggak." },
  solusi: { ...makeSection("Pesan Gampang, Bayar Gampang, Sampai Cepat.", "Udah nggak ada lagi drama was-was. Di Kripzz, semuanya kita bikin semudah jajan di warung sebelah.", 36), bgColor: "#FFFFFF", gallery: ["payment"], youtube: "" },
  testimoni: { ...makeSection("Kata Mereka Yang Udah Jajan di Kripzz 💬", "Bukan kata kita, tapi kata chat mereka ke Admin.", 36), bgColor: "#FFFFFF" },
  social: { ...makeSection("Udah Banyak yang Ngemil Bareng Kripzz", "Angka di bawah ini kehitung dari kunjungan dan klik konfirmasi di halaman ini.", 30), bgColor: "#FFF7E6" },
  produk: { ...makeSection("Pilih Snack-mu, Yuk! 🛒", "Klik produknya untuk lihat detail dan masukkan ke keranjang.", 36), bgColor: "#FFF7E6" },
  banner: { ...makeSection("Lainnya dari toko ini", "Selain snack, ada paket dan jasa lain dari toko ini. Klik banner untuk lihat detailnya.", 32), bgColor: "#FFF7E6" },
  keranjang: { ...makeSection("Keranjangmu, Yuk Dicek Lagi 🛒", "Atur pengiriman, cara bayar, dan promo di sini sebelum konfirmasi.", 36), bgColor: "#FFFDF7" },
  testimonials: [
    { name: "Rina • Malang", note: "Kripik renyah nagih", image: "testi-rina" },
    { name: "Dimas • Mahasiswa", note: "Sameday Malang super cepat", image: "testi-dimas" },
    { name: "Bu Sari", note: "Krupuk higienis, anak suka", image: "testi-sari" },
    { name: "Aulia • Surabaya", note: "Pesan ulang kedua kali", image: "testi-aulia" },
    { name: "Fajar", note: "Bayar QRIS gampang", image: "testi-fajar" },
    { name: "Nia • Batu", note: "Paket J&T aman, bubble wrap tebal", image: "testi-nia" },
    { name: "Intan • Mahasiswa", note: "Harga murah anak kos, order buat teman sekos", image: "testi-intan" },
  ],
};
const DEFAULT_PRODUCTS: ShopItem[] = [
  { recordId: null, id: "kripik-singkong-original", kind: "produk", name: "Kripik Singkong Original", price: 12000, shortDesc: "Gurih renyah, rasa klasik yang nggak pernah gagal.", longDesc: "Kripik singkong original yang gurih dan renyah. Cocok buat temen belajar dan nonton. [Chat Admin dulu kalau mau tanya](https://wa.me/628XXXXXXXXX)", gallery: ["hero-mobile"], youtube: "", status: "Tersedia", category: "Kripik" },
  { recordId: null, id: "kripik-pisang-manis", kind: "produk", name: "Kripik Pisang Manis", price: 15000, shortDesc: "Manis legit, kriuknya nagih.", longDesc: "Kripik pisang manis dengan rasa legit yang pas. [Chat Admin dulu kalau mau tanya](https://wa.me/628XXXXXXXXX)", gallery: ["hero-desktop"], youtube: "", status: "Tersedia", category: "Kripik" },
  { recordId: null, id: "kripik-tempe", kind: "produk", name: "Kripik Tempe", price: 13000, shortDesc: "Tempe renyah, gurihnya nendang.", longDesc: "Kripik tempe gurih yang renyahnya awet. [Chat Admin dulu kalau mau tanya](https://wa.me/628XXXXXXXXX)", gallery: ["mac-cheese"], youtube: "", status: "Tersedia", category: "Kripik" },
  { recordId: null, id: "keripik-ubi-ungu", kind: "produk", name: "Keripik Ubi Ungu", price: 15000, shortDesc: "Manis alami ubi ungu, warnanya cantik.", longDesc: "Keripik ubi ungu manis alami dan kriuk. [Chat Admin dulu kalau mau tanya](https://wa.me/628XXXXXXXXX)", gallery: ["sorting"], youtube: "", status: "Tersedia", category: "Kripik" },
  { recordId: null, id: "kripik-kentang-balado", kind: "produk", name: "Kripik Kentang Balado", price: 14000, shortDesc: "Pedas gurih balado, bikin nggak berhenti.", longDesc: "Kripik kentang balado pedas gurih. [Chat Admin dulu kalau mau tanya](https://wa.me/628XXXXXXXXX)", gallery: ["package"], youtube: "", status: "Tersedia", category: "Kripik" },
  { recordId: null, id: "makaroni-pedas", kind: "produk", name: "Makaroni Pedas", price: 12000, shortDesc: "Makaroni pedas gurih, pedasnya pas.", longDesc: "Makaroni pedas yang gurih dan nagih. [Chat Admin dulu kalau mau tanya](https://wa.me/628XXXXXXXXX)", gallery: ["mac-cheese"], youtube: "", status: "Tersedia", category: "Makaroni" },
];
const DEFAULT_BANNERS: ShopItem[] = [
  { recordId: null, id: "paket-hemat-ngemil", kind: "banner", name: "Paket Hemat Ngemil", price: 29000, shortDesc: "Paket hemat isi snack pilihan buat stok seminggu.", longDesc: "Paket hemat isi snack pilihan Kripzz, cocok buat stok dapur dan patungan bareng teman. [Chat Admin dulu kalau mau tanya](https://wa.me/628XXXXXXXXX)", gallery: ["hero-mobile"], youtube: "", status: "Tersedia", category: "Paket Hemat" },
  { recordId: null, id: "kripik-lumba", kind: "banner", name: "Kripik Lumba", price: 18000, shortDesc: "Kripik lumba renyah, rasa baru yang wajib coba.", longDesc: "Kripik lumba renyah dengan bumbu gurih. [Chat Admin dulu kalau mau tanya](https://wa.me/628XXXXXXXXX)", gallery: ["package"], youtube: "", status: "Tersedia", category: "Kripik" },
  { recordId: null, id: "snack-sehat-bundle", kind: "banner", name: "Snack Sehat Bundle", price: 35000, shortDesc: "Bundle snack sehat, hemat dan lengkap.", longDesc: "Bundle snack sehat isi varian pilihan, pas buat hadiah dan stok keluarga. [Chat Admin dulu kalau mau tanya](https://wa.me/628XXXXXXXXX)", gallery: ["payment"], youtube: "", status: "Tersedia", category: "Bundle" },
];
const DEFAULT_PROMOS: Promo[] = [
  { recordId: null, id: "hemat10", title: "Hemat 10% Buat Kamu", desc: "Diskon 10% untuk total belanja. Berlaku untuk semua produk. Syarat: masukkan kode saat checkout di Section Keranjang. Tidak digabung dengan promo lain.", code: "HEMAT10", value: 10, active: true },
  { recordId: null, id: "ngemil5k", title: "Potongan Rp5.000", desc: "Potongan Rp5.000 untuk pembelian minimal Rp30.000. Syarat: satu kode per pesanan, dikonfirmasi admin di WA.", code: "NGEMIL5K", value: 5000, active: true },
];
type GlobalSettings = { waNumber: string; pixelId: string; viewContentNote: string; purchaseWebhook: string; capiToken: string; ownerEmail: string; passwordHash: string; shippingOptions: string[]; paymentOptions: string[]; shippingNote: string; waButtonText: string; deliveryLocationLabel: string; deliveryLocationPlaceholder: string };
const DEFAULT_SETTINGS: GlobalSettings = { waNumber: WA_DEFAULT, pixelId: "", viewContentNote: "ViewContent kehitung saat pengunjung scroll 50% halaman.", purchaseWebhook: "", capiToken: "", ownerEmail: OWNER_EMAIL, passwordHash: DEFAULT_PASSWORD_HASH, shippingOptions: ["Same Day Malang", "JNE", "J&T", "SPX", "Lion Parcel"], paymentOptions: ["QRIS", "E-Wallet", "Transfer"], shippingNote: "Ongkir dikonfirmasi admin di WA.", waButtonText: "Konfirmasi Pesanan lewat WA", deliveryLocationLabel: "Lokasi Pengiriman", deliveryLocationPlaceholder: "Nama jalan, No rumah, RT/RW, Kecamatan, Kota/Kab, Patokan." };
const FONT_OPTIONS = ["'Sour Gummy', cursive", "'Nunito', sans-serif", "'Poppins', sans-serif", "'Fredoka', sans-serif"];
const SECTIONS_LIST = [
  { key: "hook", label: "Hook" }, { key: "pain", label: "Pain Point" }, { key: "solusi", label: "Solusi" }, { key: "testimoni", label: "Testimoni" }, { key: "social", label: "Social Proof" }, { key: "produk", label: "Produk" }, { key: "banner", label: "Lainnya / Banner" }, { key: "keranjang", label: "Keranjang / Promo" }, { key: "setting", label: "Setting Global" },
] as const;

function Gallery({ images, name, aspect = "aspect-[16/9]" }: { images: string[]; name: string; aspect?: string }) {
  const [idx, setIdx] = useState(0);
  const startX = useRef<number | null>(null);
  const list = images.length ? images : ["hero-mobile"];
  const cur = Math.min(idx, list.length - 1);
  const src = imgFor(list[cur]);
  return (
    <div>
      <div className={`relative overflow-hidden rounded-3xl bg-[#F3EFE8] ${aspect}`} onTouchStart={(e) => { startX.current = e.touches[0].clientX; }} onTouchEnd={(e) => { if (startX.current === null) return; const dx = e.changedTouches[0].clientX - startX.current; if (dx < -40) setIdx((v) => Math.min(list.length - 1, v + 1)); if (dx > 40) setIdx((v) => Math.max(0, v - 1)); startX.current = null; }}>
        {src ? <img src={src} alt={`${name} — gambar ${cur + 1}`} className="h-full w-full object-contain" /> : <div className="flex h-full w-full items-center justify-center text-[14px] font-bold text-[#6B5543]">Foto belum dipilih</div>}
        {list.length > 1 && (<>
          <button type="button" aria-label="Gambar sebelumnya" onClick={() => setIdx((v) => Math.max(0, v - 1))} className="absolute left-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow">←</button>
          <button type="button" aria-label="Gambar berikutnya" onClick={() => setIdx((v) => Math.min(list.length - 1, v + 1))} className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow">→</button>
        </>)}
        <span className="absolute bottom-2 left-2 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-bold text-white">Gambar {cur + 1} dari {list.length}</span>
      </div>
      {list.length > 1 && <div className="mt-2 flex justify-center gap-2">{list.map((g, i) => <button key={`${g}-${i}`} type="button" aria-label={`Ke gambar ${i + 1}`} onClick={() => setIdx(i)} className={`h-2.5 rounded-full ${i === cur ? "w-7 bg-[var(--pink)]" : "w-2.5 bg-[#E5D9C6]"}`} />)}</div>}
    </div>
  );
}

function AppInner() {
  const [view, setView] = useState<"buyer" | "login" | "dashboard">("buyer");
  const [sections, setSections] = useState<Sections>(DEFAULT_SECTIONS);
  const [sectionsRecordId, setSectionsRecordId] = useState<string | null>(null);
  const [settings, setSettings] = useState<GlobalSettings>(DEFAULT_SETTINGS);
  const [settingsRecordId, setSettingsRecordId] = useState<string | null>(null);
  const [products, setProducts] = useState<ShopItem[]>(DEFAULT_PRODUCTS);
  const [banners, setBanners] = useState<ShopItem[]>(DEFAULT_BANNERS);
  const [promos, setPromos] = useState<Promo[]>(DEFAULT_PROMOS);
  const [cart, setCart] = useState<Array<{ recordId: string | null; productId: string; name: string; price: number; qty: number }>>([]);
  const [cartLoading, setCartLoading] = useState(true);
  const [selected, setSelected] = useState<ShopItem | null>(null);
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);
  const [shipping, setShipping] = useState("");
  const [payment, setPayment] = useState("");
  const [deliveryLocation, setDeliveryLocation] = useState("");
  const [showCartErrors, setShowCartErrors] = useState(false);
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<Promo | null>(null);
  const [promoMessage, setPromoMessage] = useState("");
  const [promoDetail, setPromoDetail] = useState<Promo | null>(null);
  const [testiIndex, setTestiIndex] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);
  const [viewedCount, setViewedCount] = useState(1240);
  const [waClicks, setWaClicks] = useState(318);
  const [viewContentFired, setViewContentFired] = useState(false);
  const [initiateInfo, setInitiateInfo] = useState("");

  // Login
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginBusy, setLoginBusy] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [lockedUntil, setLockedUntil] = useState(0);
  const [lockLeft, setLockLeft] = useState(0);
  const [showPass, setShowPass] = useState(false);

  // Dashboard
  const [dashSection, setDashSection] = useState<string>("hook");
  const [dashSections, setDashSections] = useState<Sections>(DEFAULT_SECTIONS);
  const [dashSettings, setDashSettings] = useState<GlobalSettings>(DEFAULT_SETTINGS);
  const [dashProducts, setDashProducts] = useState<ShopItem[]>(DEFAULT_PRODUCTS);
  const [dashBanners, setDashBanners] = useState<ShopItem[]>(DEFAULT_BANNERS);
  const [dashPromos, setDashPromos] = useState<Promo[]>(DEFAULT_PROMOS);
  const [newPassword, setNewPassword] = useState("");
  const [saveMsg, setSaveMsg] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletedProductIds, setDeletedProductIds] = useState<string[]>([]);
  const [deletedBannerIds, setDeletedBannerIds] = useState<string[]>([]);
  const [deletedPromoIds, setDeletedPromoIds] = useState<string[]>([]);

  const allItems = [...products, ...banners];
  const lookup = useCallback((id: string) => allItems.find((x) => x.id === id), [products, banners]);

  const reloadCart = useCallback(async () => {
    try {
      const data = (await api("records.list", { collection: "cart" })) as { records: Array<{ id: string; value: { productId: string; qty: number } }> };
      const items: typeof cart = [];
      for (const r of data.records ?? []) {
        const p = [...DEFAULT_PRODUCTS, ...DEFAULT_BANNERS].find((x) => x.id === r.value.productId) || allItems.find((x) => x.id === r.value.productId);
        // gunakan data tersimpan terbaru bila ada, fallback default agar keranjang tidak hilang
        const found = allItems.find((x) => x.id === r.value.productId) || p;
        if (!found) continue;
        items.push({ recordId: r.id, productId: found.id, name: found.name, price: found.price, qty: Math.max(1, Number(r.value.qty) || 1) });
      }
      setCart(items);
    } catch { /* preview tanpa backend */ }
  }, [allItems]);

  useEffect(() => { reloadCart().finally(() => setCartLoading(false)); }, []);
  // Load persisted content
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [sec, set, prod, ban, pro, ana] = await Promise.all([
          api("records.list", { collection: "kripzz_sections" }) as Promise<{ records: Array<{ id: string; value: Sections }> }>,
          api("records.list", { collection: "kripzz_settings" }) as Promise<{ records: Array<{ id: string; value: GlobalSettings }> }>,
          api("records.list", { collection: "kripzz_products" }) as Promise<{ records: Array<{ id: string; value: ShopItem }> }>,
          api("records.list", { collection: "kripzz_banners" }) as Promise<{ records: Array<{ id: string; value: ShopItem }> }>,
          api("records.list", { collection: "kripzz_promos" }) as Promise<{ records: Array<{ id: string; value: Promo }> }>,
          api("records.list", { collection: "kripzz_analytics" }) as Promise<{ records: Array<{ id: string; value: { viewed: number; waClicks: number } }> }>,
        ]);
        if (cancelled) return;
        if (sec.records?.length) { setSections(sec.records[0].value); setDashSections(sec.records[0].value); setSectionsRecordId(sec.records[0].id); }
        if (set.records?.length) { const v = { ...DEFAULT_SETTINGS, ...set.records[0].value }; setSettings(v); setDashSettings(v); setSettingsRecordId(set.records[0].id); }
        if (prod.records?.length) { const list = prod.records.map((r) => ({ ...r.value, recordId: r.id })); setProducts(list); setDashProducts(list); }
        if (ban.records?.length) { const list = ban.records.map((r) => ({ ...r.value, recordId: r.id })); setBanners(list); setDashBanners(list); }
        if (pro.records?.length) { const list = pro.records.map((r) => ({ ...r.value, recordId: r.id })); setPromos(list); setDashPromos(list); }
        if (ana.records?.length) { setViewedCount(1240 + (ana.records[0].value.viewed || 0)); setWaClicks(318 + (ana.records[0].value.waClicks || 0)); }
      } catch { /* pakai data awal */ }
    })();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (view !== "buyer") return;
    const onScroll = () => {
      const h = document.documentElement;
      const pct = (window.scrollY / Math.max(1, h.scrollHeight - window.innerHeight)) * 100;
      if (pct >= 50 && !viewContentFired) { setViewContentFired(true); setViewedCount((v) => v + 1); }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [view, viewContentFired]);

  useEffect(() => {
    if (!lockedUntil) return;
    const t = setInterval(() => {
      const left = Math.max(0, Math.ceil((lockedUntil - Date.now()) / 1000));
      setLockLeft(left);
      if (left <= 0) { setLockedUntil(0); setAttempts(0); clearInterval(t); }
    }, 500);
    return () => clearInterval(t);
  }, [lockedUntil]);

  const openItem = (item: ShopItem) => { setSelected(item); setQty(1); };
  const addToCart = async () => {
    if (!selected) return;
    if (selected.status === "Tampil HABIS") return;
    setAdding(true);
    const existing = cart.find((i) => i.productId === selected.id);
    const nextQty = (existing?.qty ?? 0) + qty;
    try {
      if (existing?.recordId) await api("records.replace", { collection: "cart", id: existing.recordId, value: { productId: selected.id, qty: nextQty } });
      else await api("records.create", { collection: "cart", value: { productId: selected.id, qty }, idempotency_key: `cart-${selected.id}-${Date.now()}` });
      await reloadCart();
    } catch {
      if (existing) setCart((prev) => prev.map((i) => (i === existing ? { ...i, qty: nextQty } : i)));
      else setCart((prev) => [...prev, { recordId: null, productId: selected.id, name: selected.name, price: selected.price, qty }]);
    }
    setAdding(false);
    setSelected(null);
    document.getElementById("keranjang")?.scrollIntoView({ behavior: "smooth" });
  };
  const changeQty = async (item: typeof cart[number], n: number) => {
    if (n <= 0) { await removeItem(item); return; }
    const opt = cart.map((r) => (r === item ? { ...r, qty: n } : r)); setCart(opt);
    try { if (item.recordId) { await api("records.replace", { collection: "cart", id: item.recordId, value: { productId: item.productId, qty: n } }); await reloadCart(); } } catch { setCart(opt); }
  };
  const removeItem = async (item: typeof cart[number]) => {
    const opt = cart.filter((r) => r !== item); setCart(opt);
    try { if (item.recordId) { await api("records.delete", { collection: "cart", id: item.recordId }); await reloadCart(); } } catch { setCart(opt); }
  };
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const discount = (() => {
    if (!appliedPromo) return 0;
    // Nilai <=100 dan kode HEMAT dianggap persen, selain itu nominal — nilai promo disimpan apa adanya, hitung: jika value<=100 dan title mengandung % pakai persen, else nominal
    if (appliedPromo.value <= 100 && /%|persen/i.test(appliedPromo.title)) return Math.round((subtotal * appliedPromo.value) / 100);
    if (appliedPromo.code === "HEMAT10") return Math.round(subtotal * 0.1);
    return appliedPromo.value <= 100 && appliedPromo.value > 0 && subtotal > 0 && appliedPromo.value < 1000 ? Math.round((subtotal * appliedPromo.value) / 100) : appliedPromo.value;
  })();
  const total = Math.max(0, subtotal - discount);
  const missingCartFields: string[] = [];
  if (!deliveryLocation.trim()) missingCartFields.push(settings.deliveryLocationLabel || "Lokasi Pengiriman");
  if (!shipping) missingCartFields.push("Pengiriman");
  if (!payment) missingCartFields.push("Pembayaran");
  const isCartIncomplete = missingCartFields.length > 0 || cart.length === 0;
  const handleWaAttempt = (e: React.MouseEvent) => {
    if (isCartIncomplete) {
      e.preventDefault();
      setShowCartErrors(true);
      const firstId = !deliveryLocation.trim() ? "lokasi-pengiriman" : !shipping ? "pilih-pengiriman" : !payment ? "pilih-cara-bayar" : "keranjang";
      document.getElementById(firstId)?.scrollIntoView({ behavior: "smooth", block: "center" });
      if (!deliveryLocation.trim()) document.getElementById("lokasi-pengiriman")?.focus({ preventScroll: true } as FocusOptions);
    }
  };
  const waMessage = ["Halo Admin Kripzz, aku mau pesan:", "", ...cart.map((it, i) => `${i + 1}. ${it.name} x ${it.qty} — ${formatPrice(it.price * it.qty)}`), "", `Subtotal produk: ${formatPrice(subtotal)}`, `Ongkir: ${settings.shippingNote}`, `Promo: ${appliedPromo ? `${appliedPromo.code} (-${formatPrice(discount)})` : "-"}`, `Total bayar: ${formatPrice(total)} (belum termasuk ongkir, ongkir menyusul)`, `Pengiriman: ${shipping}`, `${settings.deliveryLocationLabel || "Lokasi Pengiriman"}: ${deliveryLocation.trim()}`, `Cara bayar: ${payment}`].join("\n");
  const waHref = `https://wa.me/${settings.waNumber}?text=${encodeURIComponent(waMessage)}`;
  const handleWaCheckout = () => {
    setInitiateInfo(`InitiateCheckout: ${cart.map((i) => `${i.name} x${i.qty}`).join(", ")} — Total ${formatPrice(total)}`);
    setWaClicks((v) => v + 1);
  };
  const scrollTesti = (idx: number) => {
    const el = carouselRef.current; if (!el) return;
    const clamped = Math.max(0, Math.min(sections.testimonials.length - 1, idx));
    const first = el.querySelector<HTMLElement>("[data-testi-slide]");
    const w = first ? first.offsetWidth + 20 : el.clientWidth;
    el.scrollTo({ left: clamped * w, behavior: "smooth" }); setTestiIndex(clamped);
  };
  const applyPromoCode = (code: string) => {
    const found = promos.find((p) => p.active && p.code.toUpperCase() === code.trim().toUpperCase());
    if (!found) { setAppliedPromo(null); setPromoMessage("Kode promo tidak ditemukan atau tidak aktif."); return; }
    setAppliedPromo(found); setPromoMessage(`Promo ${found.code} dipakai.`);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lockedUntil && Date.now() < lockedUntil) { setLoginError(`Login terkunci. Coba lagi dalam ${lockLeft} detik.`); return; }
    setLoginBusy(true); setLoginError("");
    const emailOk = loginEmail === settings.ownerEmail && loginEmail === loginEmail.toLowerCase();
    const hash = await sha256Hex(loginPass);
    if (emailOk && hash === settings.passwordHash) {
      setAttempts(0); setLoginPass(""); setView("dashboard");
      setDashSections(sections); setDashSettings(settings); setDashProducts(products); setDashBanners(banners); setDashPromos(promos);
    } else {
      const n = attempts + 1; setAttempts(n);
      if (n >= 5) { const until = Date.now() + 60000; setLockedUntil(until); setLoginError("Salah 5x. Login terkunci 1 menit."); }
      else setLoginError(`Email atau password salah. Sisa percobaan: ${5 - n}.`);
    }
    setLoginBusy(false);
  };

  const saveDashboard = async () => {
    setSaving(true); setSaveMsg("");
    try {
      // Sections
      let secId = sectionsRecordId;
      if (secId) await api("records.replace", { collection: "kripzz_sections", id: secId, value: dashSections });
      else { const c = (await api("records.create", { collection: "kripzz_sections", value: dashSections, idempotency_key: "kripzz-sections-v1" })) as { id: string }; secId = c.id; setSectionsRecordId(secId); }
      // Settings (+ password baru)
      let newSettings = { ...dashSettings };
      if (newPassword.trim()) { newSettings = { ...newSettings, passwordHash: await sha256Hex(newPassword.trim()) }; setDashSettings(newSettings); }
      let setId = settingsRecordId;
      if (setId) await api("records.replace", { collection: "kripzz_settings", id: setId, value: newSettings });
      else { const c = (await api("records.create", { collection: "kripzz_settings", value: newSettings, idempotency_key: "kripzz-settings-v1" })) as { id: string }; setId = c.id; setSettingsRecordId(setId); }
      // Deleted
      for (const id of deletedProductIds) { const it = dashProducts.find((p) => p.id === id); if (it?.recordId) await api("records.delete", { collection: "kripzz_products", id: it.recordId }); }
      for (const id of deletedBannerIds) { const it = dashBanners.find((p) => p.id === id); if (it?.recordId) await api("records.delete", { collection: "kripzz_banners", id: it.recordId }); }
      for (const id of deletedPromoIds) { const it = dashPromos.find((p) => p.id === id); if (it?.recordId) await api("records.delete", { collection: "kripzz_promos", id: it.recordId }); }
      setDeletedProductIds([]); setDeletedBannerIds([]); setDeletedPromoIds([]);
      // Products
      const savedProducts: ShopItem[] = [];
      for (const p of dashProducts) {
        if (p.recordId) { await api("records.replace", { collection: "kripzz_products", id: p.recordId, value: { ...p, recordId: null } }); savedProducts.push(p); }
        else { const c = (await api("records.create", { collection: "kripzz_products", value: { ...p, recordId: null }, idempotency_key: `kripzz-product-${p.id}` })) as { id: string }; savedProducts.push({ ...p, recordId: c.id }); }
      }
      const savedBanners: ShopItem[] = [];
      for (const p of dashBanners) {
        if (p.recordId) { await api("records.replace", { collection: "kripzz_banners", id: p.recordId, value: { ...p, recordId: null } }); savedBanners.push(p); }
        else { const c = (await api("records.create", { collection: "kripzz_banners", value: { ...p, recordId: null }, idempotency_key: `kripzz-banner-${p.id}` })) as { id: string }; savedBanners.push({ ...p, recordId: c.id }); }
      }
      const savedPromos: Promo[] = [];
      for (const p of dashPromos) {
        if (p.recordId) { await api("records.replace", { collection: "kripzz_promos", id: p.recordId, value: { ...p, recordId: null } }); savedPromos.push(p); }
        else { const c = (await api("records.create", { collection: "kripzz_promos", value: { ...p, recordId: null }, idempotency_key: `kripzz-promo-${p.id}` })) as { id: string }; savedPromos.push({ ...p, recordId: c.id }); }
      }
      setSections(dashSections); setSettings(newSettings); setProducts(savedProducts); setBanners(savedBanners); setPromos(savedPromos);
      setDashProducts(savedProducts); setDashBanners(savedBanners); setDashPromos(savedPromos);
      setNewPassword(""); setSaveMsg("Tersimpan. Tampilan pembeli langsung ikut berubah.");
    } catch { setSaveMsg("Belum tersimpan. Coba lagi saat backend tersedia."); }
    setSaving(false);
  };
  const downloadHtml = () => {
    const data = { sections: dashSections, settings: { ...dashSettings, passwordHash: "[tersembunyi]", capiToken: "[tersembunyi]" }, products: dashProducts, banners: dashBanners, promos: dashPromos };
    const html = `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>Kripzz — Data Terbaru</title></head><body><h1>Kripzz</h1><p>Data dashboard terbaru tersimpan di aplikasi. File ini berisi ringkasan data (tanpa password / token).</p><pre>${JSON.stringify(data, null, 2).replace(/</g, "&lt;")}</pre></body></html>`;
    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "kripzz-data-terbaru.html"; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  // ---------- Dashboard field helpers ----------
  const updateSection = (key: keyof Sections, patch: Partial<SectionData>) => {
    if (key === "testimonials") return;
    setDashSections((prev) => ({ ...prev, [key]: { ...prev[key] as SectionData, ...patch } }));
  };
  const TextControls = ({ label, style, onChange }: { label: string; style: TextStyle; onChange: (s: TextStyle) => void }) => (
    <div className="rounded-2xl border border-[#F2DDBB] bg-white p-3">
      <p className="text-[12px] font-extrabold text-[#6B5543]">{label}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <select value={style.align} onChange={(e) => onChange({ ...style, align: e.target.value })} className="rounded-full border border-[#F2DDBB] px-3 py-2 text-[13px] font-bold" aria-label="Rata teks"><option value="left">Rata kiri</option><option value="center">Rata tengah</option><option value="right">Rata kanan</option></select>
        <select value={style.font} onChange={(e) => onChange({ ...style, font: e.target.value })} className="rounded-full border border-[#F2DDBB] px-3 py-2 text-[13px] font-bold" aria-label="Jenis font">{FONT_OPTIONS.map((f) => <option key={f} value={f}>{f.replace(/['",]/g, "").split(",")[0]}</option>)}</select>
        <button type="button" onClick={() => onChange({ ...style, bold: !style.bold })} aria-pressed={style.bold} className={`h-9 w-9 rounded-lg border font-extrabold ${style.bold ? "bg-[var(--ink)] text-white" : "bg-white"}`}>B</button>
        <button type="button" onClick={() => onChange({ ...style, italic: !style.italic })} aria-pressed={style.italic} className={`h-9 w-9 rounded-lg border italic font-bold ${style.italic ? "bg-[var(--ink)] text-white" : "bg-white"}`}>I</button>
        <button type="button" onClick={() => onChange({ ...style, underline: !style.underline })} aria-pressed={style.underline} className={`h-9 w-9 rounded-lg border underline font-bold ${style.underline ? "bg-[var(--ink)] text-white" : "bg-white"}`}>U</button>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <label className="text-[12px] font-bold">Ukuran: {style.size}px<input type="range" min={12} max={64} value={style.size} onChange={(e) => onChange({ ...style, size: Number(e.target.value) })} className="w-full accent-[#FF4D6D]" /></label>
        <label className="text-[12px] font-bold">Jarak baris: {style.lineHeight}<input type="range" min={1} max={2} step={0.05} value={style.lineHeight} onChange={(e) => onChange({ ...style, lineHeight: Number(e.target.value) })} className="w-full accent-[#FF4D6D]" /></label>
        <label className="text-[12px] font-bold">Jarak huruf: {style.letterSpacing}px<input type="range" min={-1} max={4} step={0.1} value={style.letterSpacing} onChange={(e) => onChange({ ...style, letterSpacing: Number(e.target.value) })} className="w-full accent-[#FF4D6D]" /></label>
      </div>
    </div>
  );
  const BgControls = ({ sec, onChange }: { sec: SectionData; onChange: (p: Partial<SectionData>) => void }) => (
    <div className="rounded-2xl border border-[#F2DDBB] bg-white p-3">
      <p className="text-[12px] font-extrabold text-[#6B5543]">Background section</p>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-[13px] font-bold">Warna<input type="color" value={sec.bgColor} onChange={(e) => onChange({ bgColor: e.target.value })} className="h-9 w-11 cursor-pointer rounded-lg border p-1" /></label>
        <label className="flex-1 min-w-[180px] text-[13px] font-bold">Gambar background (nama file)<input value={sec.bgImage} onChange={(e) => onChange({ bgImage: e.target.value })} placeholder="images/bg.jpg" className="mt-1 w-full rounded-full border border-[#F2DDBB] px-3 py-2 text-[13px]" /></label>
        <select value={sec.bgImage} onChange={(e) => onChange({ bgImage: e.target.value })} className="rounded-full border border-[#F2DDBB] px-3 py-2 text-[13px] font-bold" aria-label="Pilih gambar background"><option value="">— Pilih placeholder —</option>{IMAGE_OPTIONS.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}</select>
      </div>
      <label className="mt-3 block text-[12px] font-bold">Overlay gelap-terang: {sec.overlay}%<input type="range" min={0} max={70} value={sec.overlay} onChange={(e) => onChange({ overlay: Number(e.target.value) })} className="w-full accent-[#FF4D6D]" /></label>
    </div>
  );
  const ImageListEditor = ({ gallery, onChange }: { gallery: string[]; onChange: (g: string[]) => void }) => (
    <div className="rounded-2xl border border-[#F2DDBB] bg-white p-3">
      <p className="text-[12px] font-extrabold text-[#6B5543]">Galeri — tambah / hapus / urutkan. Gambar statis & slide semua rasio.</p>
      {gallery.map((g, i) => (
        <div key={`${g}-${i}`} className="mt-2 flex flex-wrap items-center gap-2">
          <input value={g} onChange={(e) => { const n = [...gallery]; n[i] = e.target.value; onChange(n); }} placeholder="images/produk1.jpg" className="min-w-0 flex-1 rounded-full border border-[#F2DDBB] px-3 py-2 text-[13px] font-bold" aria-label={`Nama file gambar ${i + 1}`} />
          <select value={IMAGE_OPTIONS.some((o) => o.key === g) ? g : ""} onChange={(e) => { if (!e.target.value) return; const n = [...gallery]; n[i] = e.target.value; onChange(n); }} className="rounded-full border border-[#F2DDBB] px-3 py-2 text-[13px] font-bold" aria-label="Pilih placeholder"><option value="">Placeholder…</option>{IMAGE_OPTIONS.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}</select>
          <button type="button" onClick={() => { if (i === 0) return; const n = [...gallery]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; onChange(n); }} className="rounded-full border px-2.5 py-1.5 text-[12px] font-bold">↑</button>
          <button type="button" onClick={() => { if (i === gallery.length - 1) return; const n = [...gallery]; [n[i + 1], n[i]] = [n[i], n[i + 1]]; onChange(n); }} className="rounded-full border px-2.5 py-1.5 text-[12px] font-bold">↓</button>
          <button type="button" onClick={() => onChange(gallery.filter((_, j) => j !== i))} className="rounded-full bg-[#FFE9EF] px-3 py-1.5 text-[12px] font-bold text-[#8F1B36]">Hapus</button>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...gallery, "hero-mobile"])} className="mt-3 rounded-full bg-[var(--cream)] px-4 py-2 text-[13px] font-extrabold ring-1 ring-[#F2DDBB]">+ Tambah gambar</button>
      <p className="mt-2 text-[12px] text-[#6B5543]">Isi dengan nama file seperti images/produk1.jpg, atau pilih placeholder. Tanpa upload & tanpa link gambar dari website lain.</p>
    </div>
  );
  const ItemEditor = ({ items, setItems, kind, onDelete }: { items: ShopItem[]; setItems: (v: ShopItem[]) => void; kind: "produk" | "banner"; onDelete: (id: string) => void }) => (
    <div className="space-y-4">
      {items.map((it, idx) => (
        <div key={it.id} className="rounded-3xl border border-[#F2DDBB] bg-white p-4">
          <div className="flex flex-wrap justify-between gap-2"><p className="font-extrabold">{kind === "produk" ? "Produk" : "Banner"} {idx + 1}</p><div className="flex gap-2"><button type="button" onClick={() => { if (idx === 0) return; const n = [...items]; [n[idx - 1], n[idx]] = [n[idx], n[idx - 1]]; setItems(n); }} className="rounded-full border px-3 py-1.5 text-[12px] font-bold">↑</button><button type="button" onClick={() => { if (idx === items.length - 1) return; const n = [...items]; [n[idx + 1], n[idx]] = [n[idx], n[idx + 1]]; setItems(n); }} className="rounded-full border px-3 py-1.5 text-[12px] font-bold">↓</button><button type="button" onClick={() => { onDelete(it.id); setItems(items.filter((x) => x.id !== it.id)); }} className="rounded-full bg-[#FFE9EF] px-3 py-1.5 text-[12px] font-bold text-[#8F1B36]">Hapus</button></div></div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="text-[12px] font-bold">Nama<input value={it.name} onChange={(e) => setItems(items.map((x) => x.id === it.id ? { ...x, name: e.target.value } : x))} className="mt-1 w-full rounded-full border border-[#F2DDBB] px-3 py-2 text-[14px]" /></label>
            <label className="text-[12px] font-bold">Harga (Rp)<input type="number" min={0} value={it.price} onChange={(e) => setItems(items.map((x) => x.id === it.id ? { ...x, price: Number(e.target.value) } : x))} className="mt-1 w-full rounded-full border border-[#F2DDBB] px-3 py-2 text-[14px]" /></label>
            <label className="text-[12px] font-bold">Harga Coret (opsional, Rp)<input type="number" min={0} value={it.originalPrice ?? ""} onChange={(e) => setItems(items.map((x) => x.id === it.id ? { ...x, originalPrice: e.target.value === "" ? null : Number(e.target.value) } : x))} placeholder="Kosongkan kalau tidak ada harga coret" className="mt-1 w-full rounded-full border border-[#F2DDBB] px-3 py-2 text-[14px]" /></label>
            <label className="text-[12px] font-bold">Label kategori<input value={it.category} onChange={(e) => setItems(items.map((x) => x.id === it.id ? { ...x, category: e.target.value } : x))} className="mt-1 w-full rounded-full border border-[#F2DDBB] px-3 py-2 text-[14px]" /></label>
            <label className="text-[12px] font-bold">Status<select value={it.status} onChange={(e) => setItems(items.map((x) => x.id === it.id ? { ...x, status: e.target.value as ItemStatus } : x))} className="mt-1 w-full rounded-full border border-[#F2DDBB] px-3 py-2 text-[14px] font-bold"><option>Tersedia</option><option>Sembunyikan</option><option>Tampil HABIS</option></select></label>
          </div>
          <label className="mt-3 block text-[12px] font-bold">Deskripsi singkat<textarea value={it.shortDesc} onChange={(e) => setItems(items.map((x) => x.id === it.id ? { ...x, shortDesc: e.target.value } : x))} rows={2} className="mt-1 w-full rounded-2xl border border-[#F2DDBB] px-3 py-2 text-[14px]" /></label>
          <label className="mt-3 block text-[12px] font-bold">Deskripsi panjang modal — bisa sisip link: [Chat Admin dulu kalau mau tanya](https://wa.me/...)<textarea value={it.longDesc} onChange={(e) => setItems(items.map((x) => x.id === it.id ? { ...x, longDesc: e.target.value } : x))} rows={3} className="mt-1 w-full rounded-2xl border border-[#F2DDBB] px-3 py-2 text-[14px]" /></label>
          <div className="mt-3"><ImageListEditor gallery={it.gallery} onChange={(g) => setItems(items.map((x) => x.id === it.id ? { ...x, gallery: g } : x))} /></div>
          <label className="mt-3 block text-[12px] font-bold">Link / ID YouTube<input value={it.youtube} onChange={(e) => setItems(items.map((x) => x.id === it.id ? { ...x, youtube: e.target.value } : x))} placeholder="Tempel link YouTube atau ID" className="mt-1 w-full rounded-full border border-[#F2DDBB] px-3 py-2 text-[14px]" /></label>
        </div>
      ))}
      <button type="button" onClick={() => setItems([...items, { recordId: null, id: `${kind}-${Date.now()}`, kind, name: kind === "produk" ? "Produk Baru" : "Banner Baru", price: 10000, shortDesc: "", longDesc: "Deskripsi panjang. [Chat Admin dulu kalau mau tanya](https://wa.me/628XXXXXXXXX)", gallery: ["hero-mobile"], youtube: "", status: "Tersedia", category: kind === "produk" ? "Kripik" : "Paket" }])} className="rounded-full bg-[var(--ink)] px-5 py-3 text-[13px] font-extrabold text-white">+ Tambah {kind === "produk" ? "Produk" : "Banner"}</button>
    </div>
  );

  const sectionBgStyle = (sec: SectionData): React.CSSProperties => ({ backgroundColor: sec.bgColor, position: "relative" });

  // ================= LOGIN =================
  if (view === "login") {
    return (
      <div className="min-h-full w-full bg-[#FFF7E6] overflow-x-clip">
        <main className="mx-auto w-full max-w-md px-4 py-10">
          <p className="text-center font-display text-[26px] font-extrabold">Kripzz<span className="text-[var(--pink)]">.</span></p>
          <h1 className="font-display mt-6 text-center text-[32px] font-extrabold leading-tight">Masuk Pemilik</h1>
          <p className="mt-2 text-center text-[14px] font-medium text-[#6B5543]">Hanya pemilik yang bisa buka Dashboard. Pembeli tidak perlu login.</p>
          <form onSubmit={handleLogin} className="mt-6 rounded-[2rem] bg-white p-5 shadow sm:p-6">
            <label className="block text-[13px] font-extrabold">Email<input type="email" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} autoComplete="email" className="mt-1.5 w-full rounded-full border border-[#F2DDBB] px-4 py-3 text-[15px] font-bold outline-none focus:border-[var(--pink)]" /></label>
            <label className="mt-4 block text-[13px] font-extrabold">Password<span className="mt-1.5 flex gap-2"><input type={showPass ? "text" : "password"} value={loginPass} onChange={(e) => setLoginPass(e.target.value)} autoComplete="current-password" className="min-w-0 flex-1 rounded-full border border-[#F2DDBB] px-4 py-3 text-[15px] font-bold outline-none focus:border-[var(--pink)]" /><button type="button" onClick={() => setShowPass((v) => !v)} className="shrink-0 rounded-full border border-[#F2DDBB] px-3 text-[12px] font-extrabold">{showPass ? "Sembunyikan" : "Lihat"}</button></span></label>
            {loginError && <p role="alert" className="mt-3 text-[13px] font-bold text-[#8F1B36]">{loginError}</p>}
            {lockedUntil > 0 && <p className="mt-2 text-[13px] font-bold text-[#6B5543]">Terkunci: {lockLeft} detik lagi.</p>}
            <button type="submit" disabled={loginBusy || (lockedUntil > Date.now())} className="mt-5 w-full rounded-full bg-[var(--pink)] px-5 py-3.5 text-[15px] font-extrabold text-white disabled:opacity-50">{loginBusy ? "Memeriksa…" : "Masuk Dashboard"}</button>
          </form>
          <button type="button" onClick={() => setView("buyer")} className="mt-4 w-full rounded-full border border-[#F2DDBB] bg-white px-5 py-3 text-[13px] font-extrabold">← Kembali ke LP Pembeli</button>
        </main>
      </div>
    );
  }

  // ================= DASHBOARD =================
  if (view === "dashboard") {
    return (
      <div className="min-h-full w-full bg-[#FFF7E6] overflow-x-clip">
        <header className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <p className="font-display text-[22px] font-extrabold">Kripzz<span className="text-[var(--pink)]">.</span> <span className="text-[13px] font-bold text-[#6B5543]">Dashboard Pemilik • Role: Editor</span></p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setView("buyer")} className="rounded-full bg-white px-4 py-2.5 text-[13px] font-extrabold ring-1 ring-[#F2DDBB]">Lihat LP Pembeli</button>
            <button type="button" onClick={downloadHtml} className="rounded-full bg-white px-4 py-2.5 text-[13px] font-extrabold ring-1 ring-[#F2DDBB]">Download HTML Baru</button>
            <button type="button" onClick={saveDashboard} disabled={saving} className="rounded-full bg-[var(--pink)] px-5 py-2.5 text-[13px] font-extrabold text-white disabled:opacity-60">{saving ? "Menyimpan…" : "Simpan"}</button>
            <button type="button" onClick={() => { setView("buyer"); setLoginEmail(""); setLoginPass(""); }} className="rounded-full bg-[var(--ink)] px-4 py-2.5 text-[13px] font-extrabold text-white">Logout</button>
          </div>
        </header>
        {saveMsg && <p role="status" className="mx-auto max-w-6xl px-4 text-[13px] font-bold text-[#2F6B2F]">{saveMsg}</p>}
        <div className="mx-auto grid w-full max-w-6xl gap-4 px-4 pb-10 lg:grid-cols-[220px_1fr]">
          <nav aria-label="Section dashboard" className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible">
            {SECTIONS_LIST.map((s) => <button key={s.key} type="button" onClick={() => setDashSection(s.key)} className={`shrink-0 rounded-full px-4 py-3 text-left text-[13px] font-extrabold lg:rounded-2xl ${dashSection === s.key ? "bg-[var(--ink)] text-white" : "bg-white ring-1 ring-[#F2DDBB]"}`}>{s.label}</button>)}
          </nav>
          <div className="min-w-0 rounded-[2rem] bg-white p-4 shadow sm:p-6">
            <h1 className="font-display text-[26px] font-extrabold">{SECTIONS_LIST.find((s) => s.key === dashSection)?.label}</h1>
            <p className="mt-1 text-[13px] font-medium text-[#6B5543]">Preview langsung berubah di LP pembeli setelah Simpan. Kontrol per-field, tanpa editor blok.</p>

            {dashSection !== "setting" && dashSection !== "produk" && dashSection !== "banner" && dashSection !== "keranjang" && (() => {
              const key = dashSection as keyof Sections; const sec = dashSections[key] as SectionData;
              return (
                <div className="mt-5 space-y-4">
                  <label className="block text-[12px] font-bold">Judul<input value={sec.title} onChange={(e) => updateSection(key, { title: e.target.value })} className="mt-1 w-full rounded-full border border-[#F2DDBB] px-4 py-3 text-[15px] font-bold" /></label>
                  <TextControls label="Gaya judul" style={sec.titleStyle} onChange={(s) => updateSection(key, { titleStyle: s })} />
                  <label className="block text-[12px] font-bold">Deskripsi — sisip link: [teks](https://...)<textarea value={sec.desc} onChange={(e) => updateSection(key, { desc: e.target.value })} rows={3} className="mt-1 w-full rounded-2xl border border-[#F2DDBB] px-4 py-3 text-[14px]" /></label>
                  <TextControls label="Gaya deskripsi" style={sec.descStyle} onChange={(s) => updateSection(key, { descStyle: s })} />
                  <BgControls sec={sec} onChange={(p) => updateSection(key, p)} />
                  {dashSection === "hook" && <ImageListEditor gallery={sec.gallery} onChange={(g) => updateSection("hook", { gallery: g })} />}
                  {dashSection === "pain" && (<div className="grid gap-3 sm:grid-cols-2"><label className="text-[12px] font-bold">Kartu 1 — Judul<input value={sec.card1Title} onChange={(e) => updateSection("pain", { card1Title: e.target.value })} className="mt-1 w-full rounded-full border px-3 py-2.5 text-[14px]" /><textarea value={sec.card1Desc} onChange={(e) => updateSection("pain", { card1Desc: e.target.value })} rows={3} className="mt-2 w-full rounded-2xl border px-3 py-2 text-[14px]" /></label><label className="text-[12px] font-bold">Kartu 2 — Judul<input value={sec.card2Title} onChange={(e) => updateSection("pain", { card2Title: e.target.value })} className="mt-1 w-full rounded-full border px-3 py-2.5 text-[14px]" /><textarea value={sec.card2Desc} onChange={(e) => updateSection("pain", { card2Desc: e.target.value })} rows={3} className="mt-2 w-full rounded-2xl border px-3 py-2 text-[14px]" /></label></div>)}
                  {dashSection === "solusi" && (<><ImageListEditor gallery={sec.gallery} onChange={(g) => updateSection("solusi", { gallery: g })} /><label className="block text-[12px] font-bold">Link / ID YouTube Solusi<input value={sec.youtube} onChange={(e) => updateSection("solusi", { youtube: e.target.value })} className="mt-1 w-full rounded-full border px-4 py-3 text-[14px]" /></label></>)}
                  {dashSection === "testimoni" && (<div className="space-y-3">{dashSections.testimonials.map((t, i) => (<div key={i} className="grid gap-2 rounded-2xl border p-3 sm:grid-cols-3"><label className="text-[12px] font-bold">Nama<input value={t.name} onChange={(e) => setDashSections((p) => ({ ...p, testimonials: p.testimonials.map((x, j) => j === i ? { ...x, name: e.target.value } : x) }))} className="mt-1 w-full rounded-full border px-3 py-2 text-[13px]" /></label><label className="text-[12px] font-bold">Keterangan<input value={t.note} onChange={(e) => setDashSections((p) => ({ ...p, testimonials: p.testimonials.map((x, j) => j === i ? { ...x, note: e.target.value } : x) }))} className="mt-1 w-full rounded-full border px-3 py-2 text-[13px]" /></label><label className="text-[12px] font-bold">Gambar<select value={t.image} onChange={(e) => setDashSections((p) => ({ ...p, testimonials: p.testimonials.map((x, j) => j === i ? { ...x, image: e.target.value } : x) }))} className="mt-1 w-full rounded-full border px-3 py-2 text-[13px]">{IMAGE_OPTIONS.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}</select></label></div>))}</div>)}
                  {dashSection === "social" && <p className="rounded-2xl bg-[var(--cream)] p-3 text-[13px] font-bold">Counter tampil: Dilihat {viewedCount.toLocaleString("id-ID")} • Klik WA {waClicks.toLocaleString("id-ID")} • ViewContent: {viewContentFired ? "sudah kehitung (scroll 50%)" : "belum kehitung"}</p>}
                </div>
              );
            })()}

            {dashSection === "produk" && (
              <div className="mt-5"><label className="block text-[12px] font-bold">Judul section Produk<input value={dashSections.produk.title} onChange={(e) => updateSection("produk", { title: e.target.value })} className="mb-4 w-full rounded-full border px-4 py-3 text-[15px] font-bold" /></label><ItemEditor items={dashProducts} setItems={setDashProducts} kind="produk" onDelete={(id) => setDeletedProductIds((v) => [...v, id])} /></div>
            )}
            {dashSection === "banner" && (
              <div className="mt-5"><label className="block text-[12px] font-bold">Judul section Banner<input value={dashSections.banner.title} onChange={(e) => updateSection("banner", { title: e.target.value })} className="mb-4 w-full rounded-full border px-4 py-3 text-[15px] font-bold" /></label><ItemEditor items={dashBanners} setItems={setDashBanners} kind="banner" onDelete={(id) => setDeletedBannerIds((v) => [...v, id])} /></div>
            )}
            {dashSection === "keranjang" && (
              <div className="mt-5 space-y-4">
                <label className="block text-[12px] font-bold">Daftar pengiriman (pisah koma)<textarea value={dashSettings.shippingOptions.join(", ")} onChange={(e) => setDashSettings((p) => ({ ...p, shippingOptions: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) }))} rows={2} className="mt-1 w-full rounded-2xl border px-4 py-3 text-[14px]" /></label>
                <label className="block text-[12px] font-bold">Daftar pembayaran (pisah koma)<textarea value={dashSettings.paymentOptions.join(", ")} onChange={(e) => setDashSettings((p) => ({ ...p, paymentOptions: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) }))} rows={2} className="mt-1 w-full rounded-2xl border px-4 py-3 text-[14px]" /></label>
                <label className="block text-[12px] font-bold">Teks keterangan ongkir<input value={dashSettings.shippingNote} onChange={(e) => setDashSettings((p) => ({ ...p, shippingNote: e.target.value }))} className="mt-1 w-full rounded-full border px-4 py-3 text-[14px]" /></label>
                <label className="block text-[12px] font-bold">Teks tombol WA<input value={dashSettings.waButtonText} onChange={(e) => setDashSettings((p) => ({ ...p, waButtonText: e.target.value }))} className="mt-1 w-full rounded-full border px-4 py-3 text-[14px]" /></label>
                <label className="block text-[12px] font-bold">Label Lokasi Pengiriman<input value={dashSettings.deliveryLocationLabel} onChange={(e) => setDashSettings((p) => ({ ...p, deliveryLocationLabel: e.target.value }))} className="mt-1 w-full rounded-full border px-4 py-3 text-[14px]" /></label>
                <label className="block text-[12px] font-bold">Placeholder Lokasi Pengiriman<textarea value={dashSettings.deliveryLocationPlaceholder} onChange={(e) => setDashSettings((p) => ({ ...p, deliveryLocationPlaceholder: e.target.value }))} rows={2} className="mt-1 w-full rounded-2xl border px-4 py-3 text-[14px]" /></label>
                <div className="rounded-2xl border p-3">
                  <p className="text-[13px] font-extrabold">Promo — tambah / hapus / edit</p>
                  {dashPromos.map((pr) => (
                    <div key={pr.id} className="mt-3 grid gap-2 rounded-2xl border p-3 sm:grid-cols-2">
                      <label className="text-[12px] font-bold">Judul Promo<input value={pr.title} onChange={(e) => setDashPromos((prev) => prev.map((x) => x.id === pr.id ? { ...x, title: e.target.value } : x))} className="mt-1 w-full rounded-full border px-3 py-2 text-[13px]" /></label>
                      <label className="text-[12px] font-bold">Kode<input value={pr.code} onChange={(e) => setDashPromos((prev) => prev.map((x) => x.id === pr.id ? { ...x, code: e.target.value.toUpperCase() } : x))} className="mt-1 w-full rounded-full border px-3 py-2 text-[13px]" /></label>
                      <label className="text-[12px] font-bold">Nilai (10 = 10% / 5000 = Rp5.000)<input type="number" value={pr.value} onChange={(e) => setDashPromos((prev) => prev.map((x) => x.id === pr.id ? { ...x, value: Number(e.target.value) } : x))} className="mt-1 w-full rounded-full border px-3 py-2 text-[13px]" /></label>
                      <label className="flex items-end gap-2 text-[12px] font-bold"><input type="checkbox" checked={pr.active} onChange={(e) => setDashPromos((prev) => prev.map((x) => x.id === pr.id ? { ...x, active: e.target.checked } : x))} className="h-5 w-5 accent-[#FF4D6D]" /> Aktif</label>
                      <label className="text-[12px] font-bold sm:col-span-2">Deskripsi + syarat<textarea value={pr.desc} onChange={(e) => setDashPromos((prev) => prev.map((x) => x.id === pr.id ? { ...x, desc: e.target.value } : x))} rows={2} className="mt-1 w-full rounded-2xl border px-3 py-2 text-[13px]" /></label>
                      <button type="button" onClick={() => { setDeletedPromoIds((v) => [...v, pr.id]); setDashPromos((prev) => prev.filter((x) => x.id !== pr.id)); }} className="w-fit rounded-full bg-[#FFE9EF] px-3 py-1.5 text-[12px] font-bold text-[#8F1B36]">Hapus promo</button>
                    </div>
                  ))}
                  <button type="button" onClick={() => setDashPromos((prev) => [...prev, { recordId: null, id: `promo-${Date.now()}`, title: "Promo Baru", desc: "Deskripsi + syarat promo.", code: "PROMO", value: 10, active: true }])} className="mt-3 rounded-full bg-[var(--ink)] px-4 py-2.5 text-[13px] font-extrabold text-white">+ Tambah Promo</button>
                </div>
              </div>
            )}
            {dashSection === "setting" && (
              <div className="mt-5 space-y-4">
                <div className="rounded-2xl bg-[var(--cream)] p-3 text-[13px] font-bold">Status Pixel: <span className={dashSettings.pixelId ? "text-[#2F6B2F]" : "text-[#8F1B36]"}>{dashSettings.pixelId ? "Pixel Aktif" : "Belum Diisi"}</span> • Setting ini tersimpan terpisah dari edit section, jadi edit section lain tidak menghapus analitik.</div>
                <label className="block text-[12px] font-bold">Nomor WA Admin<input value={dashSettings.waNumber} onChange={(e) => setDashSettings((p) => ({ ...p, waNumber: e.target.value }))} className="mt-1 w-full rounded-full border px-4 py-3 text-[14px]" /></label>
                <label className="block text-[12px] font-bold">Pixel ID Meta<input value={dashSettings.pixelId} onChange={(e) => setDashSettings((p) => ({ ...p, pixelId: e.target.value }))} placeholder="Contoh: 1234567890" className="mt-1 w-full rounded-full border px-4 py-3 text-[14px]" /></label>
                <label className="block text-[12px] font-bold">ViewContent — kapan kehitung<textarea value={dashSettings.viewContentNote} onChange={(e) => setDashSettings((p) => ({ ...p, viewContentNote: e.target.value }))} rows={2} className="mt-1 w-full rounded-2xl border px-4 py-3 text-[14px]" /></label>
                <label className="block text-[12px] font-bold">Purchase via Webhook / Sheet URL<input value={dashSettings.purchaseWebhook} onChange={(e) => setDashSettings((p) => ({ ...p, purchaseWebhook: e.target.value }))} placeholder="https://…" className="mt-1 w-full rounded-full border px-4 py-3 text-[14px]" /></label>
                <label className="block text-[12px] font-bold">Token CAPI via Make / server<input type="password" value={dashSettings.capiToken} onChange={(e) => setDashSettings((p) => ({ ...p, capiToken: e.target.value }))} className="mt-1 w-full rounded-full border px-4 py-3 text-[14px]" /></label>
                <p className="text-[12px] text-[#6B5543]">InitiateCheckout terkirim saat klik checkout WA: nama produk + total. Purchase dicatat lewat webhook di atas.</p>
                {initiateInfo && <p className="rounded-2xl bg-[var(--cream)] p-3 text-[13px] font-bold">{initiateInfo}</p>}
                <div className="rounded-2xl border p-3">
                  <p className="text-[13px] font-extrabold">Akun Pemilik</p>
                  <label className="mt-3 block text-[12px] font-bold">Email Pemilik<input value={dashSettings.ownerEmail} onChange={(e) => setDashSettings((p) => ({ ...p, ownerEmail: e.target.value }))} className="mt-1 w-full rounded-full border px-4 py-3 text-[14px]" /></label>
                  <label className="mt-3 block text-[12px] font-bold">Password Baru (kosongkan kalau tidak ganti)<input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} autoComplete="new-password" className="mt-1 w-full rounded-full border px-4 py-3 text-[14px]" /></label>
                  <p className="mt-2 text-[12px] text-[#6B5543]">Saat disimpan, yang tersimpan hanya hash SHA-256 baru, bukan password polos.</p>
                </div>
              </div>
            )}
            <button type="button" onClick={saveDashboard} disabled={saving} className="mt-6 w-full rounded-full bg-[var(--pink)] px-5 py-3.5 text-[14px] font-extrabold text-white disabled:opacity-60">{saving ? "Menyimpan…" : "Simpan"}</button>
          </div>
        </div>
      </div>
    );
  }

  // ================= BUYER =================
  const hook = sections.hook, pain = sections.pain, solusi = sections.solusi;
  const visibleProducts = products.filter((p) => p.status !== "Sembunyikan");
  const visibleBanners = banners.filter((p) => p.status !== "Sembunyikan");
  return (
    <div className="min-h-full w-full bg-white text-[var(--ink)] overflow-x-clip">
      <main className="w-full overflow-x-clip">
        {/* 1 HOOK */}
        <section aria-labelledby="kripzz-hook" className="w-full overflow-x-clip" style={sectionBgStyle(hook)}>
          {hook.bgImage && imgFor(hook.bgImage) && <img src={imgFor(hook.bgImage) || ""} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover" />}
          {hook.overlay > 0 && <div aria-hidden="true" className="absolute inset-0 bg-black" style={{ opacity: hook.overlay / 100 }} />}
          <div className="relative mx-auto w-full max-w-6xl px-4 pt-6 pb-10 sm:px-6 lg:px-8">
            <p className="font-display text-[22px] font-extrabold">Kripzz<span className="text-[var(--pink)]">.</span></p>
            <div className="mx-auto mt-7 max-w-3xl text-center">
              <p className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full bg-[var(--pink)] px-4 py-2 text-[12px] font-bold text-white shadow sm:text-[13px]"><span aria-hidden="true">✦</span> TOKO ONLINE <span aria-hidden="true">✦</span> <span className="font-semibold">100% ONLINE, NO RIBET-RIBET</span></p>
              <h1 id="kripzz-hook" style={styleToCss(hook.titleStyle)} className="mt-5">{hook.title}</h1>
              <div className="mx-auto mt-6 max-w-[560px]"><Gallery images={hook.gallery} name="Snack Kripzz" aspect="aspect-square" /></div>
              <p style={styleToCss(hook.descStyle)} className="mx-auto mt-6 max-w-[58ch]">{renderRich(hook.desc)}</p>
              <div className="mt-6 flex flex-wrap justify-center gap-2.5">{[{ icon: "💰", label: "Harga Anak Kos Friendly" }, { icon: "🥕", label: "Snack Sehat" }, { icon: "✨", label: "Produk Baru" }].map((pill) => <span key={pill.label} className="inline-flex items-center gap-2 rounded-full border border-[#EEEEEE] bg-white px-3.5 py-2.5 text-[13px] font-bold shadow-sm [overflow-wrap:anywhere]"><span aria-hidden="true">{pill.icon}</span>{pill.label}</span>)}</div>
              <p className="mt-7 text-[14px] font-bold">Pesan Online • Dikirim ke Rumah • Halal • Stok Update Tiap Minggu</p>
              <p className="mt-7 text-[14px] font-bold">Scroll ke bawah, kita cerita dulu ya <span aria-hidden="true">👇</span></p>
            </div>
          </div>
        </section>

        {/* 2 PAIN */}
        <section aria-labelledby="kripzz-pain" className="w-full overflow-x-clip" style={sectionBgStyle(pain)}>
          {pain.bgImage && imgFor(pain.bgImage) && <img src={imgFor(pain.bgImage) || ""} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover" />}
          {pain.overlay > 0 && <div aria-hidden="true" className="absolute inset-0 bg-black" style={{ opacity: pain.overlay / 100 }} />}
          <div className="relative mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <p className="inline-flex items-center gap-2 rounded-full bg-[var(--ink)] px-4 py-2 text-[13px] font-bold text-white">RELATE NGGAK? <span aria-hidden="true">🤔</span></p>
              <h2 id="kripzz-pain" style={styleToCss(pain.titleStyle)} className="mt-5">{pain.title}</h2>
              <p style={styleToCss(pain.descStyle)} className="mx-auto mt-4 max-w-[62ch]">{renderRich(pain.desc)}</p>
            </div>
            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {[{ img: sortingImg, alt: "Proses sortir snack", t: pain.card1Title, d: pain.card1Desc, chips: "Takut nggak higienis • Takut melempem" }, { img: packageImg, alt: "Paket kardus tertutup", t: pain.card2Title, d: pain.card2Desc, chips: "Takut paket remuk • Takut ribet nungguin kurir" }].map((c) => (
                <article key={c.t} className="overflow-hidden rounded-[2rem] border border-[#EEEEEE] bg-white shadow">
                  <img src={c.img} alt={c.alt} className="aspect-[16/10] w-full object-cover" />
                  <div className="p-5 sm:p-7"><p className="font-display text-[22px] font-extrabold leading-tight [overflow-wrap:anywhere]">{c.t}</p><p className="mt-3 text-[15px] font-medium leading-relaxed text-[#6B5543] [overflow-wrap:anywhere]">{c.d}</p><p className="mt-5 inline-flex rounded-full border px-3.5 py-2 text-[12px] font-bold">{c.chips}</p></div>
                </article>
              ))}
            </div>
            <div className="mt-10 rounded-[2rem] border bg-white px-5 py-7 text-center"><p className="font-display mx-auto max-w-[52ch] text-[clamp(1.45rem,5vw,2.2rem)] font-extrabold leading-tight">Tenang, di Kripzz semua rasa was-was itu kita beresin. Lanjut ke bawah ya <span aria-hidden="true">👇</span></p><p className="mx-auto mt-4 max-w-[72ch] text-[13px] font-medium text-[#6B5543]">Catatan: Kripzz adalah toko online & distributor. Kemasan produk tetap asli dari produsen / suppliernya.</p></div>
          </div>
        </section>

        {/* 3 SOLUSI */}
        <section aria-labelledby="kripzz-solusi" className="w-full overflow-x-clip" style={sectionBgStyle(solusi)}>
          {solusi.bgImage && imgFor(solusi.bgImage) && <img src={imgFor(solusi.bgImage) || ""} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover" />}
          {solusi.overlay > 0 && <div aria-hidden="true" className="absolute inset-0 bg-black" style={{ opacity: solusi.overlay / 100 }} />}
          <div className="relative mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center"><p className="inline-flex items-center gap-2 rounded-full bg-[var(--pink)] px-4 py-2 text-[13px] font-bold text-white">SOLUSINYA DI KRIPZZ <span aria-hidden="true">✨</span></p><h2 id="kripzz-solusi" style={styleToCss(solusi.titleStyle)} className="mt-5">{solusi.title}</h2><p style={styleToCss(solusi.descStyle)} className="mx-auto mt-4 max-w-[62ch]">{renderRich(solusi.desc)}</p></div>
            <div className="mt-10 grid items-start gap-6 lg:grid-cols-[0.95fr_1.05fr]">
              <div><Gallery images={solusi.gallery.length ? solusi.gallery : ["payment"]} name="Solusi Kripzz" /><div className="mt-3 text-center">{youtubeHref(solusi.youtube) && <a href={youtubeHref(solusi.youtube)} target="_blank" rel="noopener" className="inline-flex items-center gap-2 rounded-full border bg-[#FFF1F3] px-4 py-2.5 text-[13px] font-extrabold text-[#8F1B36]">▶ Tonton Video Solusi di YouTube</a>}</div></div>
              <div className="grid gap-5">
                <article className="rounded-[2rem] border bg-white p-5 shadow sm:p-7"><p className="inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-[12px] font-extrabold"><span aria-hidden="true">🚚</span> PENGIRIMAN</p><h3 className="font-display mt-4 text-[22px] font-extrabold leading-tight">Kirimnya Ngebut, Pilihannya Banyak</h3><p className="mt-3 text-[15px] font-medium leading-relaxed text-[#6B5543]">Buat kamu di Kota Malang, bisa SAME DAY — pesan hari ini, snack sampai hari ini juga. Buat luar kota, aman via ekspedisi: JNE, J&amp;T, SPX / Shopee Express, Lion Parcel, dan ekspedisi lainnya. Semua dipacking rapat + bubble wrap biar nggak remuk di jalan.</p><div className="mt-5 flex flex-wrap gap-2">{["SAME DAY • Malang Kota", "JNE", "J&T", "SPX", "Lion Parcel", "+ Lainnya"].map((c) => <span key={c} className="rounded-full border px-3 py-2 text-[12px] font-bold [overflow-wrap:anywhere]">{c}</span>)}</div></article>
                <article className="rounded-[2rem] border bg-white p-5 shadow sm:p-7"><p className="inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-[12px] font-extrabold"><span aria-hidden="true">💳</span> PEMBAYARAN</p><h3 className="font-display mt-4 text-[22px] font-extrabold leading-tight">Bayarnya Bebas, Nggak Ribet</h3><p className="mt-3 text-[15px] font-medium leading-relaxed text-[#6B5543]">Tinggal pilih yang paling enak buat kamu: QRIS — scan langsung beres, E-Wallet — DANA / OVO / GoPay / ShopeePay, Transfer Bank — tinggal transfer, kirim bukti, beres. Nggak perlu ribet, nggak perlu keluar rumah buat bayar.</p><div className="mt-5 flex flex-wrap gap-2">{["QRIS", "E-Wallet", "Transfer Bank"].map((c) => <span key={c} className="rounded-full border px-3 py-2 text-[12px] font-bold">{c}</span>)}</div></article>
              </div>
            </div>
            <div className="mt-8 rounded-[2rem] border bg-white px-5 py-6 text-center"><p className="mx-auto max-w-[72ch] text-[15px] font-bold leading-relaxed">Pilih snack, pilih jumlah sekalian pilih cara bayarnya dan pengiriman, konfirmasi WA Admin sekalian bayar, tunggu di rumah. Udah, segampang itu.</p></div>
          </div>
        </section>

        {/* 4 TESTIMONI */}
        <section aria-labelledby="kripzz-testimoni" className="w-full bg-white overflow-x-clip" style={sectionBgStyle(sections.testimoni)}>
          <div className="relative mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center"><h2 id="kripzz-testimoni" style={styleToCss(sections.testimoni.titleStyle)}>{sections.testimoni.title}</h2><p style={styleToCss(sections.testimoni.descStyle)} className="mx-auto mt-4 max-w-[62ch]">{renderRich(sections.testimoni.desc)}</p></div>
            <div className="relative mt-10">
              <div ref={carouselRef} onScroll={(e) => { const el = e.currentTarget; const f = el.querySelector<HTMLElement>("[data-testi-slide]"); if (!f) return; const idx = Math.round(el.scrollLeft / (f.offsetWidth + 20)); setTestiIndex(Math.max(0, Math.min(sections.testimonials.length - 1, idx))); }} className="flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {sections.testimonials.map((item, i) => { const src = imgFor(item.image); return (<figure key={item.name} data-testi-slide className="w-[86%] shrink-0 snap-start overflow-hidden rounded-[2rem] border bg-white shadow sm:w-[47%] lg:w-[31.8%]" aria-label={`Testimoni ${i + 1} dari ${item.name}`}>{src ? <img src={src} alt={`Chat WhatsApp dari ${item.name}`} className="block w-full" /> : <div className="flex aspect-[4/3] items-center justify-center bg-[#F3EFE8] text-[13px] font-bold">Foto testimoni</div>}<figcaption className="px-5 py-4"><p className="text-[15px] font-extrabold [overflow-wrap:anywhere]">{item.name}</p><p className="mt-1 text-[13px] font-medium text-[#6B5543] [overflow-wrap:anywhere]">{item.note}</p></figcaption></figure>); })}
              </div>
              <div className="mt-5 flex items-center justify-center gap-3"><button type="button" onClick={() => scrollTesti(testiIndex - 1)} disabled={testiIndex === 0} aria-label="Testimoni sebelumnya" className="flex h-11 w-11 items-center justify-center rounded-full border bg-white text-[18px] font-extrabold disabled:opacity-40">←</button><div className="flex items-center gap-2">{sections.testimonials.map((it, i) => <button key={it.name} type="button" onClick={() => scrollTesti(i)} aria-label={`Ke testimoni ${i + 1}`} className={`h-2.5 rounded-full ${i === testiIndex ? "w-7 bg-[var(--pink)]" : "w-2.5 bg-[#EEEEEE]"}`} />)}</div><button type="button" onClick={() => scrollTesti(testiIndex + 1)} disabled={testiIndex >= sections.testimonials.length - 1} aria-label="Testimoni berikutnya" className="flex h-11 w-11 items-center justify-center rounded-full border bg-white text-[18px] font-extrabold disabled:opacity-40">→</button></div>
              <p className="mt-2 text-center text-[12px] font-bold text-[#6B5543]">Geser untuk lihat testimoni lainnya</p>
            </div>
          </div>
        </section>

        {/* 5 SOCIAL PROOF */}
        <section aria-labelledby="kripzz-social" className="w-full overflow-x-clip" style={sectionBgStyle(sections.social)}>
          <div className="relative mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center"><h2 id="kripzz-social" style={styleToCss(sections.social.titleStyle)}>{sections.social.title}</h2><p style={styleToCss(sections.social.descStyle)} className="mx-auto mt-4 max-w-[62ch]">{renderRich(sections.social.desc)}</p><p className="mt-2 text-[12px] font-medium text-[#6B5543]">{settings.viewContentNote}</p></div>
            <div className="mx-auto mt-8 grid max-w-3xl gap-4 sm:grid-cols-2">
              <div className="rounded-[2rem] border bg-white p-6 text-center shadow"><p className="text-[42px] font-extrabold leading-none text-[var(--orange-deep)]">{viewedCount.toLocaleString("id-ID")}</p><p className="mt-2 text-[13px] font-extrabold">Dilihat</p><p className="mt-1 text-[12px] text-[#6B5543]">{viewContentFired ? "ViewContent sudah kehitung (scroll 50%)" : "ViewContent kehitung saat scroll 50%"}</p></div>
              <div className="rounded-[2rem] border bg-white p-6 text-center shadow"><p className="text-[42px] font-extrabold leading-none text-[var(--pink)]">{waClicks.toLocaleString("id-ID")}</p><p className="mt-2 text-[13px] font-extrabold">Klik WA</p><p className="mt-1 text-[12px] text-[#6B5543]">Klik konfirmasi pesanan lewat WA</p></div>
            </div>
            <p className="mt-4 text-center text-[12px] font-bold text-[#6B5543]">Status Pixel: {settings.pixelId ? "Pixel Aktif" : "Belum Diisi"}</p>
          </div>
        </section>

        {/* 6 PRODUK */}
        <section aria-labelledby="kripzz-varian" className="w-full overflow-x-clip" style={sectionBgStyle(sections.produk)}>
          <div className="relative mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center"><h2 id="kripzz-varian" style={styleToCss(sections.produk.titleStyle)}>{sections.produk.title}</h2><p style={styleToCss(sections.produk.descStyle)} className="mx-auto mt-4 max-w-[62ch]">{renderRich(sections.produk.desc)}</p></div>
            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5">
              {visibleProducts.map((product) => { const isHabis = product.status === "Tampil HABIS"; const src = imgFor(product.gallery[0]); return (
                <button key={product.id} type="button" onClick={() => openItem(product)} className="min-w-0 overflow-hidden rounded-3xl border bg-white text-left shadow transition-transform hover:-translate-y-0.5" aria-label={`Lihat ${product.name}`}>
                  <div className="relative bg-[#F3EFE8]">{src ? <img src={src} alt={product.name} className={`block aspect-[16/9] w-full object-cover ${isHabis ? "opacity-40" : ""}`} /> : <div className="flex aspect-[16/9] items-center justify-center text-[12px] font-bold text-[#6B5543]">Foto produk</div>}{isHabis && <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center text-[32px] font-extrabold tracking-widest text-white sm:text-[40px]" style={{ WebkitTextStroke: "2px #2D1F14", textShadow: "0 2px 0 #2D1F14, 0 -2px 0 #2D1F14, 2px 0 0 #2D1F14, -2px 0 0 #2D1F14" }}>HABIS</span>}</div>
                  <div className="p-3 sm:p-4"><p className="font-display min-h-[2.2em] text-[13px] font-extrabold leading-tight [overflow-wrap:anywhere] sm:text-[17px]">{product.name}</p><p className="mt-1 text-[12px] font-medium text-[#6B5543] [overflow-wrap:anywhere] sm:text-[14px]">{product.shortDesc}</p><p className="mt-2 text-[15px] text-[var(--orange-deep)] [overflow-wrap:anywhere] sm:text-[17px]"><PriceWithStrikethrough price={product.price} originalPrice={product.originalPrice} /></p>{isHabis && <p className="mt-1 text-[12px] font-extrabold text-[#8F1B36]">HABIS — masih bisa dibaca</p>}</div>
                </button>); })}
            </div>
            {visibleProducts.length === 0 && <p className="mt-6 text-center text-[14px] font-medium text-[#6B5543]">Belum ada produk yang tampil.</p>}
          </div>
        </section>

        {/* 7 BANNER */}
        <section id="lainnya" aria-labelledby="kripzz-lainnya" className="w-full overflow-x-clip" style={sectionBgStyle(sections.banner)}>
          <div className="relative mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center"><h2 id="kripzz-lainnya" style={styleToCss(sections.banner.titleStyle)}>{sections.banner.title}</h2><p style={styleToCss(sections.banner.descStyle)} className="mx-auto mt-4 max-w-[62ch]">{renderRich(sections.banner.desc)}</p></div>
            <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-3">
              {visibleBanners.map((offer) => { const isHabis = offer.status === "Tampil HABIS"; const src = imgFor(offer.gallery[0]); return (
                <button key={offer.id} type="button" onClick={() => openItem(offer)} className="relative min-w-0 overflow-hidden rounded-3xl text-left shadow hover:-translate-y-0.5" aria-label={`Lihat ${offer.name}`} style={{ minHeight: 180 }}>
                  <span className="relative block aspect-[16/9] w-full overflow-hidden bg-[#F3EFE8]" style={{ minHeight: 180 }}>{src ? <img src={src} alt={offer.name} className={`absolute inset-0 h-full w-full object-cover ${isHabis ? "opacity-40" : ""}`} /> : <span className="absolute inset-0 flex items-center justify-center bg-[#EDEDED] text-[13px] font-bold">Foto banner</span>}{isHabis && <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center text-[36px] font-extrabold tracking-widest text-white" style={{ WebkitTextStroke: "2px #2D1F14", textShadow: "0 2px 0 #2D1F14, 0 -2px 0 #2D1F14, 2px 0 0 #2D1F14, -2px 0 0 #2D1F14" }}>HABIS</span>}<span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent p-4 pt-12"><span className="block text-[16px] font-extrabold leading-snug text-white [overflow-wrap:anywhere] sm:text-[18px]">{offer.name}</span><span className="mt-2 inline-flex flex-wrap items-baseline gap-x-2 rounded-full bg-white px-3 py-1.5 text-[12px]"><PriceWithStrikethrough price={offer.price} originalPrice={offer.originalPrice} /></span></span><span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1.5 text-[11px] font-extrabold">{offer.category}</span><span className="absolute right-3 top-3 rounded-full bg-white/95 px-3 py-1.5 text-[11px] font-extrabold">Lihat detail →</span></span>
                </button>); })}
            </div>
          </div>
        </section>

        {/* 8 KERANJANG + CHECKOUT — satu-satunya tempat WA / pengiriman / bayar / promo */}
        <section id="keranjang" aria-labelledby="kripzz-keranjang" className="w-full overflow-x-clip" style={sectionBgStyle(sections.keranjang)}>
          <div className="relative mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center"><h2 id="kripzz-keranjang" style={styleToCss(sections.keranjang.titleStyle)}>{sections.keranjang.title}</h2><p style={styleToCss(sections.keranjang.descStyle)} className="mx-auto mt-4 max-w-[62ch]">{renderRich(sections.keranjang.desc)}</p></div>
            <div className="mx-auto mt-10 grid max-w-4xl gap-5">
              <div className="rounded-[2rem] border bg-white p-5 shadow sm:p-7">
                {cartLoading ? <p className="text-[14px] font-medium text-[#6B5543]">Memuat keranjang…</p> : cart.length === 0 ? <p className="text-[15px] font-medium text-[#6B5543]">Keranjangmu masih kosong, pilih snack di atas dulu ya.</p> : (
                  <ul className="divide-y divide-[#F2DDBB]">{cart.map((item) => (<li key={item.productId} className="flex flex-wrap items-center gap-3 py-4 first:pt-0 last:pb-0"><div className="min-w-0 flex-1"><p className="font-extrabold leading-snug [overflow-wrap:anywhere]">{item.name}</p><p className="mt-1 text-[13px] text-[#6B5543]"><PriceWithStrikethrough price={item.price} originalPrice={lookup(item.productId)?.originalPrice} /></p></div><div className="flex items-center gap-2"><button type="button" onClick={() => changeQty(item, item.qty - 1)} aria-label={`Kurangi ${item.name}`} className="flex h-9 w-9 items-center justify-center rounded-full border bg-[var(--cream)] text-[18px] font-extrabold">−</button><span className="w-6 text-center font-extrabold">{item.qty}</span><button type="button" onClick={() => changeQty(item, item.qty + 1)} aria-label={`Tambah ${item.name}`} className="flex h-9 w-9 items-center justify-center rounded-full border bg-[var(--cream)] text-[18px] font-extrabold">+</button></div><p className="w-24 text-right font-extrabold [overflow-wrap:anywhere]">{formatPrice(item.price * item.qty)}</p><button type="button" onClick={() => removeItem(item)} aria-label={`Hapus ${item.name}`} className="rounded-full bg-[#FFE9EF] px-3 py-2 text-[12px] font-extrabold text-[#8F1B36]">Hapus</button></li>))}</ul>
                )}
              </div>
              <div className="rounded-[2rem] border bg-white p-5 shadow sm:p-7">
                <h3 className="font-display text-[20px] font-extrabold" id="lokasi-pengiriman-label">{settings.deliveryLocationLabel || "Lokasi Pengiriman"} <span className="text-[13px] font-bold text-[#8F1B36]">*</span></h3>
                <label className="sr-only" htmlFor="lokasi-pengiriman">{settings.deliveryLocationLabel || "Lokasi Pengiriman"}</label>
                <textarea id="lokasi-pengiriman" value={deliveryLocation} onChange={(e) => { setDeliveryLocation(e.target.value); }} required placeholder={settings.deliveryLocationPlaceholder || "Nama jalan, No rumah, RT/RW, Kecamatan, Kota/Kab, Patokan."} rows={3} className={`mt-3 w-full rounded-2xl border bg-[var(--cream)] px-4 py-3 text-[14px] font-medium outline-none focus:border-[var(--pink)] [overflow-wrap:anywhere] ${showCartErrors && !deliveryLocation.trim() ? "border-[#8F1B36] ring-1 ring-[#8F1B36]" : "border-[#F2DDBB]"}`} aria-invalid={showCartErrors && !deliveryLocation.trim()} />
                {showCartErrors && !deliveryLocation.trim() && <p role="alert" className="mt-1.5 text-[13px] font-bold text-[#8F1B36]">{settings.deliveryLocationLabel || "Lokasi Pengiriman"} wajib diisi.</p>}
                <h3 className="font-display mt-7 text-[20px] font-extrabold" id="pilih-pengiriman">Pilih Pengiriman <span className="text-[13px] font-bold text-[#8F1B36]">*</span></h3>
                <div className="mt-4 grid gap-2 sm:grid-cols-2">{settings.shippingOptions.map((o) => (<label key={o} className={`flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 text-[14px] font-bold [overflow-wrap:anywhere] ${shipping === o ? "border-[var(--pink)] bg-[#FFE9EF]" : "border-[#F2DDBB] bg-[var(--cream)]"}`}><input type="radio" name="shipping" checked={shipping === o} onChange={() => setShipping(o)} className="h-4 w-4 shrink-0 accent-[#FF4D6D]" />{o}</label>))}</div>
                {showCartErrors && !shipping && <p role="alert" className="mt-2 text-[13px] font-bold text-[#8F1B36]">Pengiriman wajib dipilih.</p>}
                <h3 className="font-display mt-7 text-[20px] font-extrabold" id="pilih-cara-bayar">Pilih Cara Bayar <span className="text-[13px] font-bold text-[#8F1B36]">*</span></h3>
                <div className="mt-4 grid gap-2 sm:grid-cols-2">{settings.paymentOptions.map((o) => (<label key={o} className={`flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 text-[14px] font-bold [overflow-wrap:anywhere] ${payment === o ? "border-[var(--pink)] bg-[#FFE9EF]" : "border-[#F2DDBB] bg-[var(--cream)]"}`}><input type="radio" name="payment" checked={payment === o} onChange={() => setPayment(o)} className="h-4 w-4 shrink-0 accent-[#FF4D6D]" />{o}</label>))}</div>
                <h3 className="font-display mt-7 text-[20px] font-extrabold">Promo</h3>
                <div className="mt-3 flex flex-wrap gap-2">{promos.filter((p) => p.active).map((p) => (<button key={p.id} type="button" onClick={() => setPromoDetail(p)} className="rounded-full border border-[#F2DDBB] bg-[var(--cream)] px-4 py-2.5 text-[13px] font-extrabold [overflow-wrap:anywhere]">{p.title} • {p.code}</button>))}</div>
                <div className="mt-3 flex flex-wrap gap-2"><label className="sr-only" htmlFor="promo-code">Kode promo</label><input id="promo-code" value={promoInput} onChange={(e) => setPromoInput(e.target.value)} placeholder="Masukkan kode promo" className="min-w-0 flex-1 rounded-full border border-[#F2DDBB] bg-[var(--cream)] px-4 py-3 text-[14px] font-bold outline-none focus:border-[var(--pink)]" /><button type="button" onClick={() => applyPromoCode(promoInput)} className="rounded-full bg-[var(--ink)] px-5 py-3 text-[13px] font-extrabold text-white">Pakai Promo</button>{appliedPromo && <button type="button" onClick={() => { setAppliedPromo(null); setPromoInput(""); setPromoMessage(""); }} className="rounded-full border px-4 py-3 text-[13px] font-extrabold">Batalkan</button>}</div>
                {promoMessage && <p role="status" className="mt-2 text-[13px] font-bold text-[#2F6B2F]">{promoMessage}</p>}
                <dl className="mt-7 space-y-2.5 border-t border-dashed pt-5 text-[14px] font-medium"><div className="flex justify-between gap-3"><dt>Subtotal</dt><dd className="font-extrabold">{formatPrice(subtotal)}</dd></div><div className="flex justify-between gap-3"><dt>Ongkir</dt><dd className="text-right text-[13px] font-extrabold [overflow-wrap:anywhere]">{settings.shippingNote}</dd></div><div className="flex justify-between gap-3"><dt>Promo {appliedPromo ? `(${appliedPromo.code})` : ""}</dt><dd className="font-extrabold text-[#2F6B2F]">{discount ? `− ${formatPrice(discount)}` : "− Rp 0"}</dd></div><div className="flex justify-between gap-3 border-t pt-3 text-[17px]"><dt className="font-extrabold">Total Bayar</dt><dd className="font-extrabold text-[var(--orange-deep)]">{formatPrice(total)}</dd></div></dl>
                <p className="mt-2 text-[12px] font-medium text-[#6B5543]">Total di atas belum termasuk ongkir — ongkir menyusul, dikonfirmasi admin di WA.</p>
                {showCartErrors && !payment && <p role="alert" className="mt-2 text-[13px] font-bold text-[#8F1B36]">Pembayaran wajib dipilih.</p>}
                <a href={waHref} target="_blank" rel="noopener" onClick={(e) => { handleWaAttempt(e); if (!isCartIncomplete) handleWaCheckout(); }} className={`mt-6 flex items-center justify-center rounded-full bg-[var(--pink)] px-5 py-4 text-center text-[15px] font-extrabold text-white shadow [overflow-wrap:anywhere] ${isCartIncomplete ? "opacity-50" : ""}`} aria-disabled={isCartIncomplete}>{settings.waButtonText} <span aria-hidden="true" className="ml-2">💬</span></a>
                {isCartIncomplete && missingCartFields.length > 0 && <p role="status" className="mt-2 text-center text-[13px] font-bold text-[#8F1B36]">Lengkapi dulu: {missingCartFields.join(", ")}</p>}
                {cart.length === 0 && <p className="mt-2 text-center text-[12px] font-medium text-[#6B5543]">Isi keranjang dulu sebelum konfirmasi.</p>}
              </div>
            </div>
          </div>
        </section>
      </main>
      <footer className="mx-auto w-full max-w-6xl px-4 pb-8 pt-2 text-center"><button type="button" onClick={() => setView("login")} className="text-[12px] font-bold text-[#6B5543] underline underline-offset-4">Masuk Pemilik</button><p className="mt-2 text-[12px] text-[#6B5543]">Kripzz • Snack sehat, harga anak kos.</p></footer>

      {/* MODAL PRODUK / BANNER — identik */}
      {selected && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 px-4 pt-[max(1rem,var(--safe-area-inset-top))] pb-6" role="dialog" aria-modal="true" aria-labelledby="item-modal-title" onClick={() => setSelected(null)}>
          <div className="mx-auto flex min-h-full w-full max-w-2xl items-center justify-center"><div className="w-full overflow-hidden rounded-[2rem] bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between gap-3 border-b px-5 py-4"><p className="text-[12px] font-extrabold tracking-wide text-[#6B5543]">{selected.kind === "banner" ? "BANNER" : "PRODUK"}</p><button type="button" onClick={() => setSelected(null)} aria-label="Tutup detail" className="flex h-10 w-10 items-center justify-center rounded-full border text-[18px] font-extrabold">×</button></div>
            <div className="p-5 sm:p-6">
              <Gallery images={selected.gallery} name={selected.name} />
              {youtubeHref(selected.youtube) && <div className="mt-4 text-center"><a href={youtubeHref(selected.youtube)} target="_blank" rel="noopener" className="inline-flex items-center gap-2 rounded-full border bg-[#FFF1F3] px-4 py-2.5 text-[13px] font-extrabold text-[#8F1B36]">▶ Tonton di YouTube</a></div>}
              <h3 id="item-modal-title" className="mt-5 text-[24px] font-extrabold leading-tight [overflow-wrap:anywhere]">{selected.name}</h3>
              <p className="mt-2 text-[24px] text-[var(--orange-deep)]"><PriceWithStrikethrough price={selected.price} originalPrice={selected.originalPrice} className="text-[24px]" /></p>
              {selected.status === "Tampil HABIS" && <p className="mt-2 inline-flex rounded-full bg-[#FFE9EF] px-3 py-1.5 text-[12px] font-extrabold text-[#8F1B36]">HABIS</p>}
              <div className="mt-4 text-[15px] leading-relaxed text-[#6B5543] [overflow-wrap:anywhere]">{renderDescription(selected.longDesc || selected.shortDesc)}</div>
              <p className="mt-5 text-[13px] font-extrabold">Jumlah</p>
              <div className="mt-2 flex flex-wrap items-center gap-3"><button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Kurangi jumlah" className="flex h-11 w-11 items-center justify-center rounded-full border bg-[var(--cream)] text-[20px] font-extrabold">−</button><span className="w-10 text-center text-[18px] font-extrabold">{qty}</span><button type="button" onClick={() => setQty((q) => q + 1)} aria-label="Tambah jumlah" className="flex h-11 w-11 items-center justify-center rounded-full border bg-[var(--cream)] text-[20px] font-extrabold">+</button><span className="text-[13px] font-bold text-[#6B5543] [overflow-wrap:anywhere]">Total: {formatPrice(selected.price * qty)} (belum ongkir, belum promo)</span></div>
              <button type="button" onClick={addToCart} disabled={adding || selected.status === "Tampil HABIS"} className="mt-6 w-full rounded-full bg-[var(--pink)] px-5 py-4 text-[14px] font-extrabold text-white disabled:opacity-50">{selected.status === "Tampil HABIS" ? "HABIS — Tidak Bisa Masuk Keranjang" : adding ? "Menambahkan…" : "Masukkan ke Keranjang"}</button>
              <p className="mt-3 text-center text-[12px] font-medium text-[#6B5543]">Setelah ini, atur pengiriman / bayar / promo di Section Keranjang.</p>
            </div>
          </div></div>
        </div>
      )}

      {/* MODAL PROMO */}
      {promoDetail && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 px-4 pt-[max(1rem,var(--safe-area-inset-top))] pb-6" role="dialog" aria-modal="true" aria-labelledby="promo-modal-title" onClick={() => setPromoDetail(null)}>
          <div className="mx-auto flex min-h-full w-full max-w-lg items-center justify-center"><div className="w-full overflow-hidden rounded-[2rem] bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between gap-3 border-b px-5 py-4"><p className="text-[12px] font-extrabold tracking-wide text-[#6B5543]">DESKRIPSI PROMO</p><button type="button" onClick={() => setPromoDetail(null)} aria-label="Tutup deskripsi promo" className="flex h-10 w-10 items-center justify-center rounded-full border text-[18px] font-extrabold">×</button></div>
            <div className="p-5 sm:p-6">
              <h3 id="promo-modal-title" className="text-[22px] font-extrabold leading-tight [overflow-wrap:anywhere]">{promoDetail.title}</h3>
              <div className="mt-3 text-[15px] leading-relaxed text-[#6B5543] [overflow-wrap:anywhere]">{renderDescription(promoDetail.desc)}</div>
              <dl className="mt-5 space-y-2 rounded-2xl bg-[var(--cream)] p-4 text-[14px]"><div className="flex justify-between gap-3"><dt className="font-bold">Kode</dt><dd className="font-extrabold">{promoDetail.code}</dd></div><div className="flex justify-between gap-3"><dt className="font-bold">Nilai</dt><dd className="font-extrabold">{promoDetail.value <= 100 && promoDetail.code === "HEMAT10" ? `${promoDetail.value}%` : formatPrice(promoDetail.value)}</dd></div><div className="flex justify-between gap-3"><dt className="font-bold">Status</dt><dd className="font-extrabold">{promoDetail.active ? "Aktif" : "Nonaktif"}</dd></div></dl>
              <div className="mt-5 grid gap-2 sm:grid-cols-2"><button type="button" onClick={() => { setPromoInput(promoDetail.code); applyPromoCode(promoDetail.code); setPromoDetail(null); document.getElementById("keranjang")?.scrollIntoView({ behavior: "smooth" }); }} className="rounded-full bg-[var(--pink)] px-4 py-3.5 text-[13px] font-extrabold text-white">Pakai Promo Ini</button><button type="button" onClick={() => setPromoDetail(null)} className="rounded-full border px-4 py-3.5 text-[13px] font-extrabold">Tutup</button></div>
            </div>
          </div></div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <div data-safe-area-inset-root className="min-h-screen w-full bg-white overflow-x-clip" style={{ boxSizing: "border-box", paddingTop: "var(--safe-area-inset-top)" }}>
      <AppInner />
    </div>
  );
}
