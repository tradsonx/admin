"use client";
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
  ReactNode,
} from "react";
import { Role, ROLE_PERMISSIONS } from "./RbacContext";

// ============ Domain Types ============
export type OrderStatus =
  | "Pending"
  | "Preparing"
  | "Out for Delivery"
  | "Delivered"
  | "Cancelled";

export interface Order {
  id: string;
  orderId: string;
  customer: string;
  customerAvatar: string;
  restaurant: string;
  rider: string;
  riderAvatar: string;
  items: string;
  itemCount: number;
  total: number;
  currency: string;
  eta: string;
  status: OrderStatus;
  paymentMethod: "Cash" | "Card" | "Mobile Money";
  zone: string;
  placedAt: string;
}

export interface Restaurant {
  id: string;
  logo: string;
  cover: string;
  name: string;
  cuisine: string;
  owner: string;
  email: string;
  phone: string;
  rating: number;
  ordersToday: number;
  ordersMonth: number;
  commission: number;
  earnings: number;
  status: "Active" | "Inactive" | "Pending Approval" | "Suspended";
  joinedAt: string;
  zone: string;
  avgPrepTime: number;
}

export interface Rider {
  id: string;
  avatar: string;
  name: string;
  vehicle: "Motorbike" | "Bicycle" | "Car";
  zone: string;
  ordersToday: number;
  ordersMonth: number;
  rating: number;
  eta: string;
  earningsToday: number;
  status: "On Delivery" | "Available" | "Offline" | "Break";
  phone: string;
  lat: number;
  lng: number;
}

export interface Customer {
  id: string;
  avatar: string;
  name: string;
  email: string;
  phone: string;
  ordersCount: number;
  spent: number;
  tier: "Bronze" | "Silver" | "Gold" | "Platinum";
  status: "Active" | "Blocked";
  joinedAt: string;
  lastOrderAt: string;
  avgRating: number;
}

export interface Ticket {
  id: string;
  ticketId: string;
  customer: string;
  subject: string;
  category: "Order" | "Payment" | "Delivery" | "Account" | "Restaurant" | "Rider";
  priority: "Low" | "Medium" | "High" | "Critical";
  status: "Open" | "In Progress" | "Resolved" | "Closed";
  agent: string;
  updatedAt: string;
  createdAt: string;
}

export interface Payout {
  id: string;
  payoutId: string;
  restaurant: string;
  period: string;
  orders: number;
  amount: number;
  commission: number;
  status: "Paid" | "Pending" | "Failed";
  date: string;
  method: "Bank Transfer" | "Mobile Money";
}

export interface Transaction {
  id: string;
  txnId: string;
  type: "Order Payment" | "Payout" | "Refund" | "Commission" | "Adjustment";
  party: string;
  amount: number;
  direction: "in" | "out";
  method: "Card" | "Mobile Money" | "Cash" | "Bank Transfer";
  status: "Completed" | "Pending" | "Failed";
  date: string;
}

export interface Promotion {
  id: string;
  code: string;
  type: "Percentage" | "Fixed" | "Free Delivery";
  value: string;
  minOrder: number;
  usage: number;
  maxUsage: number;
  startsAt: string;
  endsAt: string;
  status: "Active" | "Scheduled" | "Ended";
}

export interface NotificationItem {
  id: string;
  type: "order" | "delivery" | "payment" | "restaurant" | "rider" | "support" | "system";
  title: string;
  message: string;
  time: string;
  unread: boolean;
  color: "success" | "warning" | "error" | "info" | "primary";
}

export interface ActivityEvent {
  id: string;
  icon: "order" | "check" | "alert" | "bolt" | "user" | "dollar";
  title: string;
  detail: string;
  time: string;
  color: "success" | "warning" | "error" | "info" | "primary" | "light";
}

export interface Alert {
  id: string;
  level: "critical" | "warning" | "info";
  title: string;
  detail: string;
  time: string;
}

export interface AdminUser {
  id: string;
  avatar: string;
  name: string;
  email: string;
  role: Role;
  lastLogin: string;
  status: "Active" | "Invited";
}

export interface AuditEntry {
  id: string;
  actor: string;
  action: string;
  target: string;
  time: string;
  ip: string;
}

export interface Review {
  id: string;
  customer: string;
  avatar: string;
  target: string;
  targetType: "Restaurant" | "Rider";
  rating: number;
  comment: string;
  date: string;
  status: "Published" | "Flagged";
}

export interface Campaign {
  id: string;
  name: string;
  channel: string;
  reach: number;
  redeemed: number;
  discount: string;
  status: "Active" | "Scheduled" | "Ended" | "Draft";
  startDate: string;
  endDate: string;
  budget: number;
}

export interface Dispute {
  id: string;
  caseNo: string;
  customer: string;
  orderId: string;
  reason: string;
  amount: number;
  status: "Open" | "In Review" | "Resolved" | "Rejected";
  priority: "Low" | "Medium" | "High" | "Critical";
  owner: string;
  updatedAt: string;
}

export interface Invoice {
  id: string;
  invoiceNo: string;
  restaurant: string;
  period: string;
  amount: number;
  date: string;
  status: "Paid" | "Unpaid" | "Overdue";
}

// ============ Seed Data Generators ============
const FIRST = ["Kwame","Ama","Yaw","Efua","Kojo","Akosua","Kweku","Esi","Kofi","Adwoa","Nana","Abena","Daniel","Grace","Samuel","Linda","Michael","Sarah"];
const LAST = ["Mensah","Osei","Boateng","Asante","Adjei","Nkrumah","Darko","Tetteh","Owusu","Appiah","Addo","Johnson","Asare"];
const CUISINES = ["Fast Food","Pizza","Chicken","Burgers","Lebanese","Asian","Local Ghanaian","Sushi","Indian","Desserts","Coffee"];
const ZONES = ["Accra Central","Tema","East Legon","Osu","Spintex","Cantonments","Dzorwulu","Labone"];
const REST_NAMES = ["KFC","Papa's Pizza","Chicken Man","Burger King","Shawarma King","Chinese Wok","Pizza Hut","Chicken Republic","Nkrumah Kitchen","Labone Coffee","Sushi Express","Tema Fried Rice","Spice Bazaar","Café Deli"];

// Seeded random for consistent SSR/client rendering
let seed = 123456789;
function seededRandom() {
  seed = (seed * 9301 + 49297) % 233280;
  return seed / 233280;
}

const pickRand = <T,>(arr: T[]) => arr[Math.floor(seededRandom() * arr.length)];
const randInt = (min: number, max: number) => Math.floor(seededRandom() * (max - min + 1)) + min;
export const fmtMoney = (n: number) => `GH₵ ${n.toLocaleString()}`;
export const relTime = (mins: number) => {
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min ago`;
  const h = Math.floor(mins / 60);
  if (h < 24) return `${h} hr ago`;
  return `${Math.floor(h / 24)} days ago`;
};

let idCounter = 10000;
const newId = (prefix = "") => `${prefix}#${++idCounter}`;

// Avatar/logo helpers — use template assets where we have them, then fall back
// to free online sources (pravatar for faces, picsum for restaurant imagery) so
// no new static assets are shipped.
const LOCAL_USER_MAX = 37; // /images/user/user-01.jpg .. user-37.jpg exist
const LOCAL_PRODUCT_MAX = 5;
const avatar = (seed: number) => {
  const n = (Math.abs(seed) % 60) + 1;
  if (n <= LOCAL_USER_MAX) {
    return `/images/user/user-${String(n).padStart(2, "0")}.jpg`;
  }
  // Free keyless avatar API for indices beyond the bundled set
  return `https://i.pravatar.cc/80?img=${n}`;
};
const productAvatar = (seed: number) => {
  const n = (Math.abs(seed) % 25) + 1;
  if (n <= LOCAL_PRODUCT_MAX) {
    return `/images/product/product-${String(n).padStart(2, "0")}.jpg`;
  }
  // Food / restaurant photos from picsum (seeded so they stay stable)
  return `https://picsum.photos/seed/food-${n}/120/120`;
};
const coverImage = (seed: number | string) =>
  `https://picsum.photos/seed/ubereats-${String(seed).replace(/[^a-z0-9]/gi, "")}/640/320`;

function genOrders(n: number, startMinsAgo = 60 * 6): Order[] {
  const out: Order[] = [];
  for (let i = 0; i < n; i++) {
    const minsAgo = randInt(0, startMinsAgo);
    const status: OrderStatus =
      minsAgo < 8
        ? "Pending"
        : minsAgo < 25
        ? "Preparing"
        : minsAgo < 50
        ? "Out for Delivery"
        : Math.random() > 0.08
        ? "Delivered"
        : "Cancelled";
    const fn = pickRand(FIRST);
    const ln = pickRand(LAST);
    const itemCount = randInt(1, 5);
    const riderName =
      status === "Out for Delivery" || status === "Delivered"
        ? `${pickRand(FIRST)} ${pickRand(LAST)}`
        : "—";
    out.push({
      id: `ord-${idCounter + i + 1}`,
      orderId: newId("UE-"),
      customer: `${fn} ${ln}`,
      customerAvatar: avatar(randInt(0, 29)),
      restaurant: pickRand(REST_NAMES) + " - " + pickRand(ZONES),
      rider: riderName,
      riderAvatar: avatar(randInt(0, 29)),
      items: `${pickRand(["Burger","Pizza","Shawarma","Rice","Chicken","Sushi"])} x${itemCount} + sides`,
      itemCount,
      total: randInt(45, 450),
      currency: "GH₵",
      eta:
        status === "Delivered"
          ? "Delivered"
          : status === "Cancelled"
          ? "—"
          : `${randInt(5, 40)} min`,
      status,
      paymentMethod: pickRand(["Card", "Mobile Money", "Cash"] as const),
      zone: pickRand(ZONES),
      placedAt: relTime(minsAgo),
    });
  }
  return out;
}

function genRestaurants(n: number): Restaurant[] {
  const out: Restaurant[] = [];
  for (let i = 0; i < n; i++) {
    out.push({
      id: `rst-${i + 1}`,
      logo: productAvatar(randInt(0, 24)),
      cover: coverImage(`rst-${i + 1}`),
      name: `${REST_NAMES[i % REST_NAMES.length]}${i >= REST_NAMES.length ? " " + i : ""}`,
      cuisine: pickRand(CUISINES),
      owner: `${pickRand(FIRST)} ${pickRand(LAST)}`,
      email: `owner${i + 1}@restaurant.com`,
      phone: `+233 ${randInt(20, 59)} ${randInt(100, 999)} ${randInt(1000, 9999)}`,
      rating: +(3.8 + Math.random() * 1.2).toFixed(1),
      ordersToday: randInt(20, 400),
      ordersMonth: randInt(400, 8000),
      commission: [20, 22, 25, 28][i % 4],
      earnings: randInt(2000, 45000),
      status:
        i < 3
          ? "Pending Approval"
          : i === 7
          ? "Suspended"
          : Math.random() > 0.08
          ? "Active"
          : "Inactive",
      joinedAt: `${randInt(2022, 2025)}-${String(randInt(1, 12)).padStart(2, "0")}-${String(randInt(1, 28)).padStart(2, "0")}`,
      zone: pickRand(ZONES),
      avgPrepTime: randInt(10, 35),
    });
  }
  return out;
}

function genRiders(n: number): Rider[] {
  const out: Rider[] = [];
  for (let i = 0; i < n; i++) {
    const s = Math.random();
    out.push({
      id: `rid-${i + 1}`,
      avatar: avatar(randInt(0, 29)),
      name: `${pickRand(FIRST)} ${pickRand(LAST)}`,
      vehicle: pickRand(["Motorbike", "Bicycle", "Car"] as const),
      zone: pickRand(ZONES),
      ordersToday: randInt(0, 22),
      ordersMonth: randInt(80, 600),
      rating: +(4.0 + Math.random()).toFixed(1),
      eta: s < 0.35 ? `${randInt(5, 25)} min` : "—",
      earningsToday: randInt(80, 600),
      status:
        s < 0.35
          ? "On Delivery"
          : s < 0.75
          ? "Available"
          : s < 0.92
          ? "Offline"
          : "Break",
      phone: `+233 ${randInt(20, 59)} ${randInt(100, 999)} ${randInt(1000, 9999)}`,
      lat: 5.55 + Math.random() * 0.2,
      lng: -0.2 + Math.random() * 0.3,
    });
  }
  return out;
}

function genCustomers(n: number): Customer[] {
  const out: Customer[] = [];
  for (let i = 0; i < n; i++) {
    const orders = randInt(1, 200);
    out.push({
      id: `cust-${i + 1}`,
      avatar: avatar(randInt(0, 29)),
      name: `${pickRand(FIRST)} ${pickRand(LAST)}`,
      email: `user${i + 1}@gmail.com`,
      phone: `+233 ${randInt(20, 59)} ${randInt(100, 999)} ${randInt(1000, 9999)}`,
      ordersCount: orders,
      spent: randInt(200, 15000),
      tier:
        orders > 100
          ? "Platinum"
          : orders > 50
          ? "Gold"
          : orders > 15
          ? "Silver"
          : "Bronze",
      status: Math.random() > 0.92 ? "Blocked" : "Active",
      joinedAt: `${randInt(2022, 2025)}-${String(randInt(1, 12)).padStart(2, "0")}-${String(randInt(1, 28)).padStart(2, "0")}`,
      lastOrderAt: relTime(randInt(2, 60 * 24 * 5)),
      avgRating: +(3.7 + Math.random() * 1.3).toFixed(1),
    });
  }
  return out;
}

function genTickets(n: number): Ticket[] {
  const out: Ticket[] = [];
  const subjs = [
    "Order never arrived",
    "Wrong items delivered",
    "Refund not processed",
    "Account login issue",
    "Food quality complaint",
    "Rider was rude",
    "Payment charged twice",
    "App keeps crashing",
    "Restaurant closed early",
    "Missing promo discount",
  ];
  const agents = ["Sarah Johnson","Michael Asare","Linda Appiah","Unassigned","Kwame Addo","Peace Mensah"];
  for (let i = 0; i < n; i++) {
    const minsAgo = randInt(5, 60 * 48);
    out.push({
      id: `tk-${i + 1}`,
      ticketId: `#TK-${4821 - i}`,
      customer: `${pickRand(FIRST)} ${pickRand(LAST)}`,
      subject: pickRand(subjs),
      category: pickRand(["Order","Payment","Delivery","Account","Restaurant","Rider"] as const),
      priority: pickRand(["Low","Medium","High","Critical"] as const),
      status:
        minsAgo < 60
          ? "Open"
          : minsAgo < 360
          ? "In Progress"
          : Math.random() > 0.2
          ? "Resolved"
          : "Closed",
      agent: pickRand(agents),
      updatedAt: relTime(minsAgo),
      createdAt: relTime(minsAgo + randInt(30, 120)),
    });
  }
  return out;
}

function genPayouts(n: number): Payout[] {
  const out: Payout[] = [];
  for (let i = 0; i < n; i++) {
    const orders = randInt(200, 2500);
    const amount = orders * randInt(80, 220);
    out.push({
      id: `po-${i + 1}`,
      payoutId: `#PO-${20481 - i}`,
      restaurant: `${pickRand(REST_NAMES)} - ${pickRand(ZONES)}`,
      period: `Week ${randInt(1,4)}, Jun 2025`,
      orders,
      amount,
      commission: Math.round(amount * 0.22),
      status: pickRand(["Paid","Pending","Failed"] as const),
      date: `Jul ${String(randInt(1,8)).padStart(2,"0")}, 2025`,
      method: pickRand(["Bank Transfer","Mobile Money"] as const),
    });
  }
  return out;
}

function genTransactions(n: number): Transaction[] {
  const out: Transaction[] = [];
  const types: Transaction["type"][] = ["Order Payment","Payout","Refund","Commission","Adjustment"];
  for (let i = 0; i < n; i++) {
    const t = pickRand(types);
    const dir: "in" | "out" = t === "Order Payment" || t === "Commission" ? "in" : "out";
    out.push({
      id: `tx-${i + 1}`,
      txnId: `#TX-${80000 + i}`,
      type: t,
      party: t === "Payout" ? `${pickRand(REST_NAMES)}` : `${pickRand(FIRST)} ${pickRand(LAST)}`,
      amount: randInt(20, 4500),
      direction: dir,
      method: pickRand(["Card","Mobile Money","Cash","Bank Transfer"] as const),
      status: Math.random() > 0.07 ? "Completed" : Math.random() > 0.5 ? "Pending" : "Failed",
      date: relTime(randInt(2, 60 * 24 * 7)),
    });
  }
  return out;
}

function genPromotions(): Promotion[] {
  return [
    { id:"pr-1", code:"WELCOME20", type:"Percentage", value:"20%", minOrder:50, usage:1245, maxUsage:5000, startsAt:"2025-01-01", endsAt:"2025-12-31", status:"Active" },
    { id:"pr-2", code:"FREESHIP", type:"Free Delivery", value:"GH₵0", minOrder:30, usage:3892, maxUsage:10000, startsAt:"2025-02-01", endsAt:"2025-12-31", status:"Active" },
    { id:"pr-3", code:"SAVE10", type:"Fixed", value:"GH₵10", minOrder:80, usage:560, maxUsage:2000, startsAt:"2025-06-01", endsAt:"2025-08-31", status:"Active" },
    { id:"pr-4", code:"SUMMER25", type:"Percentage", value:"25%", minOrder:100, usage:0, maxUsage:500, startsAt:"2025-08-01", endsAt:"2025-08-31", status:"Scheduled" },
    { id:"pr-5", code:"EASTER15", type:"Percentage", value:"15%", minOrder:60, usage:892, maxUsage:1000, startsAt:"2025-04-01", endsAt:"2025-04-30", status:"Ended" },
    { id:"pr-6", code:"STUDENT", type:"Percentage", value:"15%", minOrder:25, usage:2100, maxUsage:10000, startsAt:"2025-01-01", endsAt:"2025-12-31", status:"Active" },
  ];
}

function genCampaigns(): Campaign[] {
  return [
    { id:"cmp-1", name:"Summer Sizzle 2025", channel:"Push + Email", reach:42000, redeemed:1245, discount:"25%", status:"Active", startDate:"Jul 01, 2025", endDate:"Aug 31, 2025", budget:25000 },
    { id:"cmp-2", name:"Welcome WELCOME20", channel:"In-app", reach:12800, redeemed:8420, discount:"20%", status:"Active", startDate:"Jan 01, 2025", endDate:"Dec 31, 2025", budget:12000 },
    { id:"cmp-3", name:"Ramadan Kareem", channel:"SMS + Push", reach:28000, redeemed:8921, discount:"15%", status:"Ended", startDate:"Mar 01, 2025", endDate:"Apr 10, 2025", budget:18000 },
    { id:"cmp-4", name:"Free Delivery Week", channel:"Push", reach:86000, redeemed:0, discount:"GH₵0 delivery", status:"Scheduled", startDate:"Aug 15, 2025", endDate:"Aug 22, 2025", budget:8000 },
  ];
}

function genAdminUsers(): AdminUser[] {
  const roles: Role[] = ["super_admin","finance_admin","operations_admin","support_admin","viewer","finance_admin","operations_admin","support_admin"];
  const out: AdminUser[] = [];
  const names = ["You (Super Admin)","Nana Owusu","Abena Serwaa","Kofi Danso","Adwoa Badu","Kwabena Jnr","Efua Nyamekye","Akua Boakye"];
  roles.forEach((r,i)=>{
    out.push({
      id: `adm-${i + 1}`,
      avatar: avatar(i),
      name: names[i],
      email: `${names[i].toLowerCase().replace(/[^a-z]/g,"")}@ubereats.gh`,
      role: r,
      lastLogin: i===0 ? "Now" : relTime(randInt(5, 60*24*5)),
      status: Math.random() > 0.1 ? "Active" : "Invited",
    });
  });
  return out;
}

function genAudit(n: number): AuditEntry[] {
  const out: AuditEntry[] = [];
  const actions = ["approved restaurant","cancelled order","processed payout","issued refund","updated commission rate","banned user","created promo code","updated role permissions","approved rider KYC","exported CSV report"];
  for (let i = 0; i < n; i++) {
    out.push({
      id: `aud-${i + 1}`,
      actor: pickRand(["Nana Owusu","Abena Serwaa","Kofi Danso","Adwoa Badu","You"]),
      action: pickRand(actions),
      target: `${pickRand(["Order","Customer","Restaurant","Rider","Promo","User"])} ${randInt(1000,9999)}`,
      time: relTime(randInt(1, 60*24*5)),
      ip: `41.210.${randInt(0,255)}.${randInt(0,255)}`,
    });
  }
  return out;
}

function genReviews(n: number): Review[] {
  const out: Review[] = [];
  const comments = [
    "Food was cold on arrival","Driver was very polite and fast","Best jollof I've had on the app!","Order took 90 minutes. Ridiculous.","Pizza was soggy","Excellent service, five stars",
    "Missing item in my order","Restaurant is consistently good","Rider went to wrong address","Loved the packaging!","Portions too small for the price","Will order again for sure"
  ];
  for (let i = 0; i < n; i++) {
    out.push({
      id: `rev-${i + 1}`,
      customer: `${pickRand(FIRST)} ${pickRand(LAST)}`,
      avatar: avatar(randInt(0,29)),
      target: Math.random()>0.5 ? `${pickRand(REST_NAMES)}` : `${pickRand(FIRST)} ${pickRand(LAST)}`,
      targetType: Math.random()>0.5 ? "Restaurant" : "Rider",
      rating: randInt(1,5),
      comment: pickRand(comments),
      date: relTime(randInt(30, 60*72)),
      status: Math.random() > 0.85 ? "Flagged" : "Published",
    });
  }
  return out;
}

function genNotifications(): NotificationItem[] {
  return [
    { id:"n-1", type:"order", title:"New Order", message:"Kwame M. placed order #UE-9482 from KFC Osu", time:"Just now", unread:true, color:"primary" },
    { id:"n-2", type:"delivery", title:"Delivery Delayed", message:"Daniel A. is running 12 min late on #UE-9477", time:"3 min ago", unread:true, color:"warning" },
    { id:"n-3", type:"payment", title:"Payout Failed", message:"Payout to Burger King failed (bank issue)", time:"12 min ago", unread:true, color:"error" },
    { id:"n-4", type:"restaurant", title:"Restaurant Approved", message:"Sushi Express approved and now live", time:"1 hr ago", unread:false, color:"success" },
    { id:"n-5", type:"rider", title:"New Rider Signup", message:"Eric O. completed KYC and is ready", time:"2 hrs ago", unread:false, color:"info" },
    { id:"n-6", type:"support", title:"Ticket Escalated", message:"#TK-4819 (refund) escalated to L2", time:"3 hrs ago", unread:false, color:"warning" },
    { id:"n-7", type:"system", title:"Daily Target", message:"You've hit 82% of today's order target", time:"6 hrs ago", unread:false, color:"success" },
  ];
}

function genDisputes(tickets: Ticket[]): Dispute[] {
  const reasons = ["Item missing","Late delivery","Wrong order","Food quality","Overcharged","Rider behavior","Unauthorized charge"];
  return tickets
    .filter((t) => t.priority === "Critical" || t.priority === "High")
    .slice(0, 8)
    .map((t, i) => ({
      id: `dis-${i + 1}`,
      caseNo: `#DS-${2000 + i}`,
      customer: t.customer,
      orderId: `#UE-${randInt(9000, 9999)}`,
      reason: reasons[i % reasons.length],
      amount: randInt(30, 350),
      status: (i % 3 === 0 ? "Resolved" : i % 3 === 1 ? "In Review" : "Open") as Dispute["status"],
      priority: t.priority as Dispute["priority"],
      owner: t.agent,
      updatedAt: t.updatedAt,
    }));
}

function genInvoices(payouts: Payout[]): Invoice[] {
  return payouts.map((p, i) => ({
    id: `inv-${i + 1}`,
    invoiceNo: `INV-2025-${String(1000 + i).padStart(4, "0")}`,
    restaurant: p.restaurant,
    period: p.period,
    amount: p.commission,
    date: p.date,
    status:
      p.status === "Paid"
        ? "Paid"
        : p.status === "Failed"
        ? "Overdue"
        : ("Unpaid" as Invoice["status"]),
  }));
}

// ============ Live Activity events (ticker) ============
const ACTIVITY_TEMPLATES = [
  { icon:"order" as const, color:"primary" as const, tpl:"placed order" },
  { icon:"check" as const, color:"success" as const, tpl:"order delivered by" },
  { icon:"bolt" as const, color:"info" as const, tpl:"rider en route to" },
  { icon:"dollar" as const, color:"success" as const, tpl:"payout sent to" },
  { icon:"alert" as const, color:"warning" as const, tpl:"refund issued to" },
  { icon:"user" as const, color:"info" as const, tpl:"new restaurant signed up:" },
];

// ============ Context ============
interface DataState {
  orders: Order[];
  restaurants: Restaurant[];
  riders: Rider[];
  customers: Customer[];
  tickets: Ticket[];
  payouts: Payout[];
  transactions: Transaction[];
  promotions: Promotion[];
  campaigns: Campaign[];
  notifications: NotificationItem[];
  activity: ActivityEvent[];
  admins: AdminUser[];
  audit: AuditEntry[];
  reviews: Review[];
  disputes: Dispute[];
  invoices: Invoice[];
  kpis: {
    revenue: number;
    ordersToday: number;
    activeRestaurants: number;
    activeRiders: number;
    avgDeliveryTime: number;
    onTimeRate: number;
    cancelRate: number;
    csat: number;
    newCustomers: number;
    refunds: number;
  };
  updateOrderStatus: (id: string, s: OrderStatus) => void;
  addNotification: (n: Omit<NotificationItem, "id" | "time" | "unread"> & { unread?: boolean }) => void;
  markAllRead: () => void;
  toggleRestaurantStatus: (id: string) => void;
  deleteRestaurant: (id: string) => void;
  addRestaurant: (data: { name: string; cuisine: string; owner: string; email: string; phone: string; zone: string; commission: number }) => void;
  resolveTicket: (id: string) => void;
  assignTicket: (id: string, agent?: string) => void;
  closeTicket: (id: string) => void;
  deleteTicket: (id: string) => void;
  retryPayout: (id: string) => void;
  markPayoutPaid: (id: string) => void;
  deletePayout: (id: string) => void;
  addPayout: (data: { restaurant: string; period: string; orders: number; amount: number; commission: number; method: Payout["method"] }) => void;
  createPromo: (p: Omit<Promotion, "id" | "usage">) => void;
  togglePromoStatus: (id: string) => void;
  deletePromo: (id: string) => void;
  updateRole: (id: string, r: Role) => void;
  resolveDispute: (id: string, resolution: "Resolved" | "Rejected") => void;
  toggleCustomerStatus: (id: string) => void;
  deleteReview: (id: string) => void;
  approveReview: (id: string) => void;
  createOrder: (data: { customer: string; restaurant: string; total: number }) => void;
  approveRestaurant: (id: string) => void;
  rejectRestaurant: (id: string) => void;
  markInvoicePaid: (id: string) => void;
  toggleCampaignStatus: (id: string) => void;
  deleteCampaign: (id: string) => void;
  createCampaign: (data: { name: string; channel: string; discount: string; budget: number; startDate: string; endDate: string }) => void;
  sendMessage: (to: string, channel: "rider" | "customer" | "restaurant", subject: string) => void;
  refetchAll: () => void;
  resetAll: () => void;
}

const DataCtx = createContext<DataState | undefined>(undefined);

const STORAGE_KEY = "ubereats_admin_state_v1";

function makeInitial(): Omit<
  DataState,
  | "updateOrderStatus"
  | "addNotification"
  | "markAllRead"
  | "toggleRestaurantStatus"
  | "deleteRestaurant"
  | "addRestaurant"
  | "resolveTicket"
  | "assignTicket"
  | "closeTicket"
  | "deleteTicket"
  | "retryPayout"
  | "markPayoutPaid"
  | "deletePayout"
  | "addPayout"
  | "createPromo"
  | "togglePromoStatus"
  | "deletePromo"
  | "updateRole"
  | "resolveDispute"
  | "toggleCustomerStatus"
  | "deleteReview"
  | "approveReview"
  | "createOrder"
  | "approveRestaurant"
  | "rejectRestaurant"
  | "markInvoicePaid"
  | "toggleCampaignStatus"
  | "deleteCampaign"
  | "createCampaign"
  | "sendMessage"
  | "refetchAll"
  | "resetAll"
> {
  // Reset seed for consistent data generation
  seed = 123456789;
  const orders = genOrders(40);
  const revenue = orders.filter((o) => o.status !== "Cancelled").reduce((s, o) => s + o.total, 0);
  const riders = genRiders(24);
  const restaurants = genRestaurants(16);
  const customers = genCustomers(28);
  const tickets = genTickets(12);
  const payouts = genPayouts(10);
  const transactions = genTransactions(18);
  const promotions = genPromotions();
  const campaigns = genCampaigns();
  const notifications = genNotifications();
  const activity: ActivityEvent[] = Array.from({ length: 10 }).map((_, i) => {
    const t = ACTIVITY_TEMPLATES[i % ACTIVITY_TEMPLATES.length];
    return {
      id: `seed-${i}`,
      icon: t.icon,
      color: t.color,
      title: pickRand(FIRST) + " " + pickRand(LAST),
      detail: t.tpl + " " + pickRand([...REST_NAMES, ...FIRST]),
      time: relTime(i * 2 + 1),
    };
  });
  const audit = genAudit(14);
  const reviews = genReviews(12);
  const disputes = genDisputes(tickets);
  const invoices = genInvoices(payouts);
  return {
    orders,
    restaurants,
    riders,
    customers,
    tickets,
    payouts,
    transactions,
    promotions,
    campaigns,
    notifications,
    activity,
    admins: genAdminUsers(),
    audit,
    reviews,
    disputes,
    invoices,
    kpis: {
      revenue,
      ordersToday: orders.length,
      activeRestaurants: restaurants.filter((r) => r.status === "Active").length,
      activeRiders: riders.filter((r) => r.status !== "Offline").length,
      avgDeliveryTime: 28,
      onTimeRate: 94.2,
      cancelRate: 6.4,
      csat: 4.6,
      newCustomers: 342,
      refunds: 18240,
    },
  };
}

// Memoized initial state to ensure server/client consistency
let cachedInitialState: ReturnType<typeof makeInitial> | null = null;
function getInitialState() {
  if (!cachedInitialState) {
    cachedInitialState = makeInitial();
  }
  return cachedInitialState;
}

// Helper: load from storage or create fresh
function loadState() {
  // Always return the cached initial state to ensure consistency
  return getInitialState();
}

type CoreState = Omit<DataState,
  | "updateOrderStatus"|"addNotification"|"markAllRead"|"toggleRestaurantStatus"|"deleteRestaurant"|"addRestaurant"
  | "resolveTicket"|"assignTicket"|"closeTicket"|"deleteTicket"|"retryPayout"|"markPayoutPaid"|"deletePayout"|"addPayout"
  | "createPromo"|"togglePromoStatus"|"deletePromo"|"updateRole"|"resolveDispute"|"toggleCustomerStatus"
  | "deleteReview"|"approveReview"|"createOrder"|"approveRestaurant"|"rejectRestaurant"|"markInvoicePaid"
  | "toggleCampaignStatus"|"deleteCampaign"|"createCampaign"|"sendMessage"|"refetchAll"|"resetAll">;

export function DataProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<CoreState>(() => loadState() as CoreState);
  const [isHydrated, setIsHydrated] = useState(false);

  // Load from localStorage after hydration completes
  useEffect(() => {
    setIsHydrated(true);
    if (typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        // Basic sanity check
        if (parsed.orders && parsed.restaurants) {
          setState(parsed);
        }
      }
    } catch {
      // ignore errors
    }
  }, []);

  // Persist to localStorage on every state change (only after hydration)
  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state, isHydrated]);

  // Helper push an activity + audit log entry on mutations
  const pushActivity = (
    icon: ActivityEvent["icon"],
    color: ActivityEvent["color"],
    title: string,
    detail: string
  ) => {
    setState((prev: CoreState) => ({
      ...prev,
      activity: [
        { id: `ev-${Date.now()}-${Math.random()}`, icon, color, title, detail, time: "Just now" },
        ...prev.activity,
      ].slice(0, 40),
    }));
  };

  const pushAudit = (action: string, target: string) => {
    setState((prev: CoreState) => ({
      ...prev,
      audit: [
        {
          id: `aud-${Date.now()}`,
          actor: "You",
          action,
          target,
          time: "Just now",
          ip: "41.210.12.34",
        },
        ...prev.audit,
      ].slice(0, 200),
    }));
  };

  // LIVE tick: every 4.5s add an event, bump KPIs slightly, occasionally add new order
  useEffect(() => {
    const interval = setInterval(() => {
      setState((prev) => {
        const t = pickRand(ACTIVITY_TEMPLATES);
        const fn = pickRand(FIRST);
        const ln = pickRand(LAST);
        const newEvent: ActivityEvent = {
          id: `ev-${Date.now()}-${Math.random()}`,
          icon: t.icon,
          color: t.color,
          title: `${fn} ${ln}`,
          detail: t.tpl + " " + pickRand(REST_NAMES),
          time: "Just now",
        };
        const addOrder = Math.random() < 0.3;
        let newOrders = prev.orders;
        let newKpis = { ...prev.kpis };
        let newNotifs = prev.notifications;
        if (addOrder) {
          const o = genOrders(1, 3)[0];
          newOrders = [o, ...prev.orders].slice(0, 120);
          newKpis = {
            ...newKpis,
            ordersToday: newKpis.ordersToday + 1,
            revenue: newKpis.revenue + o.total,
          };
          if (Math.random() < 0.6) {
            const nn: NotificationItem = {
              id: `n-${Date.now()}-${Math.random()}`,
              type: "order",
              title: "New Order",
              message: `${o.customer} placed ${o.orderId}`,
              time: "Just now",
              unread: true,
              color: "primary",
            };
            newNotifs = [nn, ...prev.notifications].slice(0, 40);
          }
        }
        return {
          ...prev,
          orders: newOrders,
          notifications: newNotifs,
          activity: [newEvent, ...prev.activity].slice(0, 40),
          kpis: newKpis,
        };
      });
    }, 4500);
    return () => clearInterval(interval);
  }, []);

  // ---------- Mutations ----------
  const updateOrderStatus = useCallback((id: string, s: OrderStatus) => {
    setState((p) => ({
      ...p,
      orders: p.orders.map((o) =>
        o.id === id ? { ...o, status: s, eta: s === "Delivered" ? "Delivered" : s === "Cancelled" ? "—" : o.eta } : o
      ),
    }));
    const o = state.orders.find((x) => x.id === id);
    if (o) {
      pushActivity("check", s === "Cancelled" ? "warning" : "success", "You", `marked ${o.orderId} as ${s}`);
      pushAudit(`updated order status to ${s}`, o.orderId);
    }
  }, [state.orders]);

  const addNotification = useCallback(
    (n: Omit<NotificationItem, "id" | "time" | "unread"> & { unread?: boolean }) => {
      const nn: NotificationItem = {
        id: `n-${Date.now()}-${Math.random()}`,
        time: "Just now",
        unread: n.unread ?? true,
        ...n,
      };
      setState((p) => ({ ...p, notifications: [nn, ...p.notifications].slice(0, 40) }));
    },
    []
  );

  const markAllRead = useCallback(() => {
    setState((p) => ({ ...p, notifications: p.notifications.map((n) => ({ ...n, unread: false })) }));
  }, []);

  const toggleRestaurantStatus = useCallback((id: string) => {
    setState((p) => ({
      ...p,
      restaurants: p.restaurants.map((r) =>
        r.id === id
          ? { ...r, status: r.status === "Active" ? "Suspended" : "Active" }
          : r
      ),
    }));
    const r = state.restaurants.find((x) => x.id === id);
    if (r) {
      const next = r.status === "Active" ? "Suspended" : "Active";
      pushActivity(next === "Active" ? "check" : "alert", next === "Active" ? "success" : "warning", "You", `${next === "Active" ? "reactivated" : "suspended"} ${r.name}`);
      pushAudit(`${next === "Active" ? "reactivated" : "suspended"} restaurant`, r.name);
      addNotification({
        type: "restaurant",
        title: next === "Active" ? "Restaurant Reactivated" : "Restaurant Suspended",
        message: `${r.name} has been ${next === "Active" ? "reactivated" : "suspended"}`,
        color: next === "Active" ? "success" : "warning",
      });
    }
  }, [state.restaurants, addNotification]);

  const deleteRestaurant = useCallback((id: string) => {
    const r = state.restaurants.find((x) => x.id === id);
    setState((p) => ({ ...p, restaurants: p.restaurants.filter((x) => x.id !== id) }));
    if (r) {
      pushActivity("alert", "error", "You", `removed ${r.name}`);
      pushAudit("deleted restaurant", r.name);
    }
  }, [state.restaurants]);

  const addRestaurant = useCallback(
    (data: { name: string; cuisine: string; owner: string; email: string; phone: string; zone: string; commission: number }) => {
      const id = `rst-${Date.now()}`;
      const nr: Restaurant = {
        id,
        logo: productAvatar(Math.floor(Math.random() * 25)),
        cover: coverImage(id),
        name: data.name,
        cuisine: data.cuisine,
        owner: data.owner,
        email: data.email,
        phone: data.phone,
        rating: 0,
        ordersToday: 0,
        ordersMonth: 0,
        commission: data.commission,
        earnings: 0,
        status: "Pending Approval",
        joinedAt: new Date().toISOString().slice(0, 10),
        zone: data.zone,
        avgPrepTime: 20,
      };
      setState((p) => ({ ...p, restaurants: [nr, ...p.restaurants] }));
      pushActivity("user", "info", data.owner, `applied as a new restaurant: ${data.name}`);
      pushAudit("created restaurant application", data.name);
      addNotification({
        type: "restaurant",
        title: "New Restaurant Application",
        message: `${data.name} applied to join the platform`,
        color: "info",
      });
    },
    [addNotification]
  );

  const resolveTicket = useCallback((id: string) => {
    setState((p) => ({
      ...p,
      tickets: p.tickets.map((t) =>
        t.id === id ? { ...t, status: "Resolved", agent: "You", updatedAt: "Just now" } : t
      ),
    }));
    const tk = state.tickets.find((x) => x.id === id);
    if (tk) {
      pushActivity("check", "success", "You", `resolved ${tk.ticketId}`);
      pushAudit("resolved ticket", tk.ticketId);
      addNotification({
        type: "support",
        title: "Ticket Resolved",
        message: `${tk.ticketId} was marked as resolved`,
        color: "success",
      });
    }
  }, [state.tickets, addNotification]);

  const assignTicket = useCallback((id: string, agent = "You") => {
    setState((p) => ({
      ...p,
      tickets: p.tickets.map((t) =>
        t.id === id ? { ...t, agent, status: "In Progress", updatedAt: "Just now" } : t
      ),
    }));
    pushAudit("assigned ticket to " + agent, id);
  }, []);

  const closeTicket = useCallback((id: string) => {
    setState((p) => ({
      ...p,
      tickets: p.tickets.map((t) => (t.id === id ? { ...t, status: "Closed", updatedAt: "Just now" } : t)),
    }));
    pushAudit("closed ticket", id);
  }, []);

  const deleteTicket = useCallback((id: string) => {
    const tk = state.tickets.find((x) => x.id === id);
    setState((p) => ({ ...p, tickets: p.tickets.filter((x) => x.id !== id) }));
    if (tk) pushAudit("deleted ticket", tk.ticketId);
  }, [state.tickets]);

  const retryPayout = useCallback((id: string) => {
    setState((p) => ({ ...p, payouts: p.payouts.map((pp) => (pp.id === id ? { ...pp, status: "Pending" } : pp)) }));
    const po = state.payouts.find((x) => x.id === id);
    if (po) {
      pushActivity("bolt", "info", "System", `retrying payout ${po.payoutId}`);
      addNotification({
        type: "payment",
        title: "Payout Retrying",
        message: `${po.payoutId} to ${po.restaurant} is being retried`,
        color: "warning",
      });
      setTimeout(() => {
        setState((p) => ({ ...p, payouts: p.payouts.map((pp) => (pp.id === id ? { ...pp, status: "Paid", date: "Today" } : pp)) }));
        addNotification({
          type: "payment",
          title: "Payout Successful",
          message: `${po.payoutId} to ${po.restaurant} completed`,
          color: "success",
        });
        pushActivity("dollar", "success", "System", `paid ${po.payoutId} to ${po.restaurant}`);
        pushAudit("processed payout", po.payoutId);
      }, 1800);
    }
  }, [state.payouts, addNotification]);

  const markPayoutPaid = useCallback((id: string) => {
    const po = state.payouts.find((x) => x.id === id);
    setState((p) => ({ ...p, payouts: p.payouts.map((pp) => (pp.id === id ? { ...pp, status: "Paid", date: "Today" } : pp)) }));
    if (po) {
      pushAudit("marked payout as paid", po.payoutId);
      addNotification({ type: "payment", title: "Payout Marked Paid", message: po.payoutId, color: "success" });
    }
  }, [state.payouts, addNotification]);

  const deletePayout = useCallback((id: string) => {
    const po = state.payouts.find((x) => x.id === id);
    setState((p) => ({ ...p, payouts: p.payouts.filter((x) => x.id !== id) }));
    if (po) pushAudit("deleted payout", po.payoutId);
  }, [state.payouts]);

  const addPayout = useCallback(
    (data: { restaurant: string; period: string; orders: number; amount: number; commission: number; method: Payout["method"] }) => {
      const id = `po-${Date.now()}`;
      const np: Payout = {
        id,
        payoutId: `#PO-${Math.floor(20500 + Math.random() * 900)}`,
        restaurant: data.restaurant,
        period: data.period,
        orders: data.orders,
        amount: data.amount,
        commission: data.commission,
        status: "Pending",
        date: "Today",
        method: data.method,
      };
      setState((p) => ({ ...p, payouts: [np, ...p.payouts] }));
      pushAudit("created payout", np.payoutId);
      addNotification({ type: "payment", title: "Payout Created", message: `${np.payoutId} for ${np.restaurant}`, color: "info" });
    },
    [addNotification]
  );

  const createPromo = useCallback(
    (p: Omit<Promotion, "id" | "usage">) => {
      setState((pr) => ({
        ...pr,
        promotions: [{ ...p, id: `pr-${Date.now()}`, usage: 0 }, ...pr.promotions],
      }));
      pushActivity("bolt", "primary", "You", `created promo ${p.code}`);
      pushAudit("created promo code", p.code);
      addNotification({ type: "system", title: "Promo Created", message: `${p.code} is now ${p.status}`, color: "success" });
    },
    [addNotification]
  );

  const togglePromoStatus = useCallback((id: string) => {
    setState((p) => ({
      ...p,
      promotions: p.promotions.map((pr) =>
        pr.id === id ? { ...pr, status: pr.status === "Active" ? "Ended" : "Active" } : pr
      ),
    }));
    const pr = state.promotions.find((x) => x.id === id);
    if (pr) {
      const next = pr.status === "Active" ? "Ended" : "Active";
      pushAudit(`${next === "Active" ? "activated" : "paused"} promo`, pr.code);
      addNotification({
        type: "system",
        title: `Promo ${next === "Active" ? "Activated" : "Paused"}`,
        message: pr.code,
        color: next === "Active" ? "success" : "warning",
      });
    }
  }, [state.promotions, addNotification]);

  const deletePromo = useCallback((id: string) => {
    const pr = state.promotions.find((x) => x.id === id);
    setState((p) => ({ ...p, promotions: p.promotions.filter((x) => x.id !== id) }));
    if (pr) pushAudit("deleted promo", pr.code);
  }, [state.promotions]);

  const updateRole = useCallback((id: string, r: Role) => {
    setState((p) => ({ ...p, admins: p.admins.map((a) => (a.id === id ? { ...a, role: r } : a)) }));
    const a = state.admins.find((x) => x.id === id);
    if (a) {
      pushAudit(`updated role to ${r} for`, a.name);
      addNotification({ type: "system", title: "Role Updated", message: `${a.name} → ${r}`, color: "info" });
    }
  }, [state.admins, addNotification]);

  const resolveDispute = useCallback((id: string, resolution: "Resolved" | "Rejected") => {
    setState((p) => ({
      ...p,
      disputes: p.disputes.map((d) => (d.id === id ? { ...d, status: resolution } : d)),
    }));
    const d = state.disputes.find((x) => x.id === id);
    if (d) {
      pushAudit(`${resolution === "Resolved" ? "resolved" : "rejected"} dispute`, d.caseNo);
      addNotification({
        type: "support",
        title: resolution === "Resolved" ? "Dispute Resolved" : "Dispute Rejected",
        message: `${d.caseNo} — ${d.customer}`,
        color: resolution === "Resolved" ? "success" : "error",
      });
    }
  }, [state.disputes, addNotification]);

  const toggleCustomerStatus = useCallback((id: string) => {
    setState((p) => ({
      ...p,
      customers: p.customers.map((c) =>
        c.id === id ? { ...c, status: c.status === "Active" ? "Blocked" : "Active" } : c
      ),
    }));
    const c = state.customers.find((x) => x.id === id);
    if (c) {
      const next = c.status === "Active" ? "Blocked" : "Active";
      pushAudit(`${next === "Blocked" ? "blocked" : "unblocked"} customer`, c.name);
    }
  }, [state.customers]);

  const deleteReview = useCallback((id: string) => {
    setState((p) => ({ ...p, reviews: p.reviews.filter((r) => r.id !== id) }));
    pushAudit("deleted review", id);
  }, []);

  const approveReview = useCallback((id: string) => {
    setState((p) => ({
      ...p,
      reviews: p.reviews.map((r) => (r.id === id ? { ...r, status: "Published" } : r)),
    }));
    pushAudit("approved review", id);
  }, []);

  const refetchAll = useCallback(() => {
    // No-op — kept for compatibility. Real-time state is already updating.
  }, []);

  const resetAll = useCallback(() => {
    if (typeof window !== "undefined") localStorage.removeItem(STORAGE_KEY);
    setState(makeInitial() as DataState);
  }, []);

  const createOrder = useCallback(
    (data: { customer: string; restaurant: string; total: number }) => {
      const id = `ord-${Date.now()}`;
      const no: Order = {
        id,
        orderId: `UE-${Math.floor(9000 + Math.random() * 999)}`,
        customer: data.customer || "Walk-in Customer",
        customerAvatar: avatar(randInt(0, 29)),
        restaurant: data.restaurant || pickRand(REST_NAMES),
        rider: "—",
        riderAvatar: avatar(0),
        items: "Mixed items x1",
        itemCount: 1,
        total: data.total || 100,
        currency: "GH₵",
        eta: `${randInt(20, 45)} min`,
        status: "Pending",
        paymentMethod: "Cash",
        zone: pickRand(ZONES),
        placedAt: "Just now",
      };
      setState((p) => ({
        ...p,
        orders: [no, ...p.orders],
        kpis: { ...p.kpis, ordersToday: p.kpis.ordersToday + 1, revenue: p.kpis.revenue + no.total },
      }));
      pushActivity("order", "primary", no.customer, `placed ${no.orderId} (manual)`);
      pushAudit("created manual order", no.orderId);
      addNotification({ type: "order", title: "New Manual Order", message: `${no.orderId} from ${no.customer}`, color: "primary" });
    },
    [addNotification]
  );

  const approveRestaurant = useCallback(
    (id: string) => {
      setState((p) => ({
        ...p,
        restaurants: p.restaurants.map((r) => (r.id === id ? { ...r, status: "Active" } : r)),
      }));
      const r = state.restaurants.find((x) => x.id === id);
      if (r) {
        pushActivity("check", "success", "You", `approved ${r.name}`);
        pushAudit("approved restaurant", r.name);
        addNotification({ type: "restaurant", title: "Restaurant Approved", message: `${r.name} is now live`, color: "success" });
      }
    },
    [state.restaurants, addNotification]
  );

  const rejectRestaurant = useCallback(
    (id: string) => {
      const r = state.restaurants.find((x) => x.id === id);
      setState((p) => ({ ...p, restaurants: p.restaurants.filter((x) => x.id !== id) }));
      if (r) {
        pushActivity("alert", "error", "You", `rejected ${r.name}`);
        pushAudit("rejected restaurant application", r.name);
        addNotification({ type: "restaurant", title: "Application Rejected", message: r.name, color: "error" });
      }
    },
    [state.restaurants, addNotification]
  );

  const markInvoicePaid = useCallback(
    (id: string) => {
      setState((p) => ({
        ...p,
        invoices: p.invoices.map((i) => (i.id === id ? { ...i, status: "Paid" } : i)),
      }));
      const inv = state.invoices.find((x) => x.id === id);
      if (inv) pushAudit("marked invoice as paid", inv.invoiceNo);
    },
    [state.invoices]
  );

  const toggleCampaignStatus = useCallback(
    (id: string) => {
      setState((p) => ({
        ...p,
        campaigns: p.campaigns.map((c) =>
          c.id === id
            ? { ...c, status: c.status === "Active" ? "Ended" : c.status === "Ended" ? "Draft" : "Active" }
            : c
        ),
      }));
      const c = state.campaigns.find((x) => x.id === id);
      if (c) pushAudit(`toggled campaign status for`, c.name);
    },
    [state.campaigns]
  );

  const deleteCampaign = useCallback(
    (id: string) => {
      const c = state.campaigns.find((x) => x.id === id);
      setState((p) => ({ ...p, campaigns: p.campaigns.filter((x) => x.id !== id) }));
      if (c) pushAudit("deleted campaign", c.name);
    },
    [state.campaigns]
  );

  const createCampaign = useCallback(
    (data: { name: string; channel: string; discount: string; budget: number; startDate: string; endDate: string }) => {
      const nc: Campaign = {
        id: `cmp-${Date.now()}`,
        name: data.name,
        channel: data.channel,
        reach: 0,
        redeemed: 0,
        discount: data.discount,
        status: "Scheduled",
        startDate: data.startDate,
        endDate: data.endDate,
        budget: data.budget,
      };
      setState((p) => ({ ...p, campaigns: [nc, ...p.campaigns] }));
      pushActivity("bolt", "primary", "You", `launched campaign: ${data.name}`);
      pushAudit("created campaign", data.name);
      addNotification({ type: "system", title: "Campaign Scheduled", message: data.name, color: "success" });
    },
    [addNotification]
  );

  const sendMessage = useCallback(
    (to: string, channel: "rider" | "customer" | "restaurant", subject: string) => {
      pushActivity("bolt", "info", "You", `messaged ${channel} ${to}: ${subject}`);
      pushAudit(`sent message to ${channel}`, to);
      addNotification({
        type: channel === "rider" ? "rider" : channel === "restaurant" ? "restaurant" : "system",
        title: "Message sent",
        message: `${subject} → ${to}`,
        color: "info",
      });
    },
    [addNotification]
  );

  return (
    <DataCtx.Provider
      value={{
        ...state,
        updateOrderStatus,
        addNotification,
        markAllRead,
        toggleRestaurantStatus,
        deleteRestaurant,
        addRestaurant,
        resolveTicket,
        assignTicket,
        closeTicket,
        deleteTicket,
        retryPayout,
        markPayoutPaid,
        deletePayout,
        addPayout,
        createPromo,
        togglePromoStatus,
        deletePromo,
        updateRole,
        resolveDispute,
        toggleCustomerStatus,
        deleteReview,
        approveReview,
        createOrder,
        approveRestaurant,
        rejectRestaurant,
        markInvoicePaid,
        toggleCampaignStatus,
        deleteCampaign,
        createCampaign,
        sendMessage,
        refetchAll,
        resetAll,
      }}
    >
      {children}
    </DataCtx.Provider>
  );
}

export function useData() {
  const c = useContext(DataCtx);
  if (!c) throw new Error("useData must be used within DataProvider");
  return c;
}
