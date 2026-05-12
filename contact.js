// Centralised brand & contact info for Tahiya KidoMart.
export const BRAND = {
  name: "Tahiya KidoMart",
  tagline: "Learning Through Play",
  phone: "01743136584",
  phoneIntl: "+8801743136584",
  whatsappNumber: "8801743136584",
  email: "tareqsikder7@gmail.com",
  address: "Dhonia, Dhaka-1236, Bangladesh",
  serviceArea: "All Over Bangladesh",
  facebookUrl: "https://www.facebook.com/share/18VNGwpcLt/",
  messengerUrl: "https://www.facebook.com/share/18VNGwpcLt/",
  logo: "https://customer-assets.emergentagent.com/job_07f88b74-1253-4432-a357-d3691332d5da/artifacts/wadvhov7_file_000000009290724697351353a8a984cc.png",
  heroBanner: "https://customer-assets.emergentagent.com/job_07f88b74-1253-4432-a357-d3691332d5da/artifacts/uohm8o1v_file_000000006998724388632c5692808d1e.png",
};

export const waLink = (text) => {
  const base = `https://wa.me/${BRAND.whatsappNumber}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
};

export const orderText = (productName) =>
  `Hi Tahiya KidoMart! 👋  I'd like to order: ${productName}. Could you please share availability and delivery details?`;
