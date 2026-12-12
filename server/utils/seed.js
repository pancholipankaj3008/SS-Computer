import 'dotenv/config';
import mongoose from 'mongoose';
import Admin from '../models/Admin.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Setting from '../models/Setting.js';
import { slugify } from './slugify.js';

const categories = [
  ['Computers & Laptops', 'Desktops, laptops and custom-built systems'],
  ['CCTV & Security', 'Cameras, DVR/NVR recorders and accessories'],
  ['Networking & Switches', 'Switches, routers, firewalls and access points'],
  ['Printers & Scanners', 'Printers, toners, cartridges and scanners'],
  ['RAM, SSD & HDD', 'Memory and storage upgrades'],
  ['Fiber & Cabling', 'LAN cables, fiber patch cords and structured cabling'],
  ['Walkie Talkies', 'Two-way radios for industry, events and security'],
];

// Sample listings so the site is not empty on day one. Edit or delete them from the admin panel.
const samples = [
  ['Dome CCTV Camera', 'CCTV & Security', 'CP PLUS', 'Indoor dome camera for offices, shops and homes. Installation and configuration included with our service.', ['Clear day and night video', 'Wide viewing angle', 'Professional installation'], true],
  ['Bullet CCTV Camera', 'CCTV & Security', 'Hikvision', 'Weather-resistant bullet camera for outdoor entrances, parking areas and boundary walls.', ['Outdoor ready', 'Night vision', 'Remote viewing setup'], true],
  ['24-Port Network Switch', 'Networking & Switches', 'Cisco', 'Rack-mount switch for office LANs and structured cabling projects.', ['24 Gigabit ports', 'Rack mountable', 'Installation support'], true],
  ['Wi-Fi Access Point', 'Networking & Switches', 'Aruba', 'Business-grade wireless access point for reliable coverage across offices and floors.', ['Dual band Wi-Fi', 'Centralised management', 'Site survey available'], false],
  ['Business Laptop', 'Computers & Laptops', 'HP', 'Reliable laptops for office work, accounts and daily business use. Models available on request.', ['Genuine warranty', 'OS and software setup', 'Upgrades available'], true],
  ['Office Desktop PC', 'Computers & Laptops', 'Dell', 'Desktop computers for offices and schools, assembled or branded, with RAM/SSD upgrade options.', ['Branded or custom assembled', 'Fast SSD options', 'On-site support'], false],
  ['Laser Printer', 'Printers & Scanners', 'HP', 'Monochrome laser printers for busy offices. We also handle installation, toner and repair.', ['Fast printing', 'Network ready', 'Repair and service'], false],
  ['SSD Upgrade', 'RAM, SSD & HDD', 'Western Digital', 'Replace a slow hard drive with an SSD and bring an older computer back to life.', ['Quick boot times', 'Data migration', 'Fitted by our engineers'], false],
  ['Two-Way Walkie Talkie', 'Walkie Talkies', '', 'Long range, clear voice radios for factories, events, hotels and security teams.', ['Long range communication', 'Clear voice quality', 'Rechargeable'], false],
];

await mongoose.connect(process.env.MONGO_URI);

if (!(await Admin.findOne())) {
  await Admin.create({ email: process.env.ADMIN_EMAIL || 'admin@sscomputer.in', password: process.env.ADMIN_PASSWORD || 'ChangeMe@123' });
  console.log(`Admin created: ${process.env.ADMIN_EMAIL || 'admin@sscomputer.in'}`);
}

await Setting.get();

const catMap = {};
for (const [name, description] of categories) {
  const cat = (await Category.findOne({ name })) || (await Category.create({ name, description, slug: slugify(name) }));
  catMap[name] = cat._id;
}

if (!(await Product.countDocuments())) {
  for (const [name, cat, brand, description, features, featured] of samples) {
    await Product.create({ name, slug: slugify(name), category: catMap[cat], brand, description, features, featured });
  }
  console.log(`Added ${samples.length} sample products`);
}

console.log('Seed complete');
await mongoose.disconnect();
