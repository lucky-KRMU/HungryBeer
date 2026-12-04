import MenuItem from '../models/MenuItem.js';
import Order from '../models/Order.js';
import TableBooking from '../models/TableBooking.js';
import User from '../models/User.js';

const starterMenuItems = [
  {
    name: 'Belgian Golden Witbier (500ml Growler)',
    category: 'Signature Brews',
    price: 360,
    description: 'Crisp wheat ale brewed with Valencia orange peel and crushed coriander.',
    image: 'https://images.unsplash.com/photo-1608270119159-4d6d3713000b?w=500&auto=format&fit=crop&q=80',
    isVeg: true,
    isBeer: true,
    isBestseller: true,
    inStock: true
  },
  {
    name: 'Hoppy Sunset IPA (500ml Growler)',
    category: 'Signature Brews',
    price: 390,
    description: 'Double dry-hopped IPA bursting with tropical citrus and piney aroma.',
    image: 'https://images.unsplash.com/photo-1535958636474-b021ee887b13?w=500&auto=format&fit=crop&q=80',
    isVeg: true,
    isBeer: true,
    isBestseller: true,
    inStock: true
  },
  {
    name: 'Beer-Battered Buffalo Hot Wings',
    category: 'Starters & Wings',
    price: 340,
    description: 'Crispy wings glazed in house sriracha butter, served with blue cheese dip.',
    image: 'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?w=500&auto=format&fit=crop&q=80',
    isVeg: false,
    isBeer: false,
    isBestseller: true,
    inStock: true
  },
  {
    name: 'Truffle Cheddar Smashed Burger',
    category: 'Gourmet Burgers',
    price: 420,
    description: 'Double smashed patty with aged cheddar, caramelized onions, and truffle aioli.',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&auto=format&fit=crop&q=80',
    isVeg: false,
    isBeer: false,
    isBestseller: true,
    inStock: true
  },
  {
    name: 'Cheesy Garlic Pull-Apart Loaf',
    category: 'Starters & Wings',
    price: 260,
    description: 'Warm sourdough loaf stuffed with roasted garlic butter and mozzarella.',
    image: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=500&auto=format&fit=crop&q=80',
    isVeg: true,
    isBeer: false,
    isBestseller: false,
    inStock: true
  }
];

export const seedSellerStarterData = async (restaurant, sellerId, buyerUser = null) => {
  const createdMenu = await MenuItem.insertMany(
    starterMenuItems.map((item) => ({
      ...item,
      restaurantId: restaurant._id
    }))
  );

  let buyer = buyerUser;
  if (!buyer) {
    buyer = await User.findOne({ role: 'buyer' });
  }
  const buyerId = buyer ? buyer._id : sellerId;

  const uniqueSuffix = () => Math.floor(100000 + Math.random() * 900000);

  const sampleOrders = [
    {
      orderId: `HB-${uniqueSuffix()}`,
      buyerId,
      sellerId,
      restaurantId: restaurant._id,
      restaurantName: restaurant.name,
      items: [
        {
          menuItemId: createdMenu[0]._id,
          name: createdMenu[0].name,
          price: createdMenu[0].price,
          quantity: 2,
          isVeg: true,
          isBeer: true
        },
        {
          menuItemId: createdMenu[3]._id,
          name: createdMenu[3].name,
          price: createdMenu[3].price,
          quantity: 1,
          isVeg: false,
          isBeer: false
        }
      ],
      itemTotal: 1140,
      deliveryFee: 0,
      packagingFee: 10,
      taxes: 57,
      discount: 0,
      grandTotal: 1207,
      deliveryAddress: 'Apartment 4B, Emerald Heights, Ring Road',
      deliveryNote: 'Leave at security desk',
      orderStatus: 'Placed',
      statusHistory: [{ status: 'Placed', updatedAt: new Date() }],
      paymentMethod: 'UPI',
      paymentStatus: 'Completed'
    },
    {
      orderId: `HB-${uniqueSuffix()}`,
      buyerId,
      sellerId,
      restaurantId: restaurant._id,
      restaurantName: restaurant.name,
      items: [
        {
          menuItemId: createdMenu[1]._id,
          name: createdMenu[1].name,
          price: createdMenu[1].price,
          quantity: 1,
          isVeg: true,
          isBeer: true
        },
        {
          menuItemId: createdMenu[2]._id,
          name: createdMenu[2].name,
          price: createdMenu[2].price,
          quantity: 1,
          isVeg: false,
          isBeer: false
        }
      ],
      itemTotal: 730,
      deliveryFee: 0,
      packagingFee: 10,
      taxes: 37,
      discount: 0,
      grandTotal: 777,
      deliveryAddress: 'Villa 12, Palm Meadows, Indiranagar',
      deliveryNote: 'Ring bell once',
      orderStatus: 'Preparing',
      statusHistory: [
        { status: 'Placed', updatedAt: new Date(Date.now() - 18 * 60000) },
        { status: 'Accepted', updatedAt: new Date(Date.now() - 14 * 60000) },
        { status: 'Preparing', updatedAt: new Date(Date.now() - 8 * 60000) }
      ],
      paymentMethod: 'Credit/Debit Card',
      paymentStatus: 'Completed'
    },
    {
      orderId: `HB-${uniqueSuffix()}`,
      buyerId,
      sellerId,
      restaurantId: restaurant._id,
      restaurantName: restaurant.name,
      items: [
        {
          menuItemId: createdMenu[4]._id,
          name: createdMenu[4].name,
          price: createdMenu[4].price,
          quantity: 2,
          isVeg: true,
          isBeer: false
        }
      ],
      itemTotal: 520,
      deliveryFee: 0,
      packagingFee: 10,
      taxes: 26,
      discount: 0,
      grandTotal: 556,
      deliveryAddress: 'Tower C, Cyber Gateway',
      deliveryNote: '',
      orderStatus: 'Delivered',
      statusHistory: [
        { status: 'Placed', updatedAt: new Date(Date.now() - 75 * 60000) },
        { status: 'Accepted', updatedAt: new Date(Date.now() - 70 * 60000) },
        { status: 'Preparing', updatedAt: new Date(Date.now() - 60 * 60000) },
        { status: 'Out for Delivery', updatedAt: new Date(Date.now() - 40 * 60000) },
        { status: 'Delivered', updatedAt: new Date(Date.now() - 20 * 60000) }
      ],
      deliveredAt: new Date(Date.now() - 20 * 60000),
      paymentMethod: 'UPI',
      paymentStatus: 'Completed'
    }
  ];

  await Order.insertMany(sampleOrders);

  const sampleBookings = [
    {
      bookingCode: `HB-TBL-${uniqueSuffix()}`,
      buyerId,
      restaurantId: restaurant._id,
      restaurantName: restaurant.name,
      guestName: 'Kunal Singhal',
      guestPhone: '+91 98765 55443',
      numGuests: '4 Guests',
      bookingDate: 'Today, 8:30 PM (Prime DJ Hour)',
      status: 'Confirmed'
    },
    {
      bookingCode: `HB-TBL-${uniqueSuffix()}`,
      buyerId,
      restaurantId: restaurant._id,
      restaurantName: restaurant.name,
      guestName: 'Aarav Malhotra',
      guestPhone: '+91 98765 33221',
      numGuests: '2 Guests',
      bookingDate: 'Today, 9:30 PM (Late Night Brews)',
      status: 'Confirmed'
    },
    {
      bookingCode: `HB-TBL-${uniqueSuffix()}`,
      buyerId,
      restaurantId: restaurant._id,
      restaurantName: restaurant.name,
      guestName: 'Meera Iyer',
      guestPhone: '+91 98765 99881',
      numGuests: '6 Guests',
      bookingDate: 'Tomorrow, 1:00 PM (Sunday Drunch)',
      status: 'Completed'
    }
  ];

  await TableBooking.insertMany(sampleBookings);
};
