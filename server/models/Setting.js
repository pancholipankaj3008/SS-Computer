import mongoose from 'mongoose';

export const DEFAULT_SETTINGS = {
  businessName: 'SS COMPUTER',
  tagline: 'Build. Connect. Grow.',
  phone: '7990739620',
  whatsapp: '917990739620', // country code + number, digits only
  email: 'sscomputer7337@gmail.com',
  address: 'Shop Number 102, Orchit Complex, Dr Minhaj Hospital Ke Upper, Manubar Chokdi, Bharuch, Gujarat 392001',
  gstin: '24GABPP4292J1ZE',
  hours: '',
  mapEmbed: 'https://www.google.com/maps?q=Orchit+Complex+Manubar+Chokdi+Bharuch+Gujarat&output=embed',
};

const settingSchema = new mongoose.Schema(
  Object.fromEntries(Object.entries(DEFAULT_SETTINGS).map(([k, v]) => [k, { type: String, default: v, trim: true }])),
  { timestamps: true }
);

settingSchema.statics.get = async function get() {
  return (await this.findOne()) || this.create({});
};

export default mongoose.model('Setting', settingSchema);
