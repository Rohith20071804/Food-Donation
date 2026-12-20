require('dotenv').config();
const bcrypt = require('bcryptjs');
const prisma = require('../server/prisma');

async function main() {
  console.log('Seeding FoodBridge DEMO data (Part E)...');

  await prisma.reportIssue.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.emailOutbox.deleteMany();
  await prisma.donation.deleteMany();
  await prisma.recipientRequest.deleteMany();
  await prisma.passwordResetToken.deleteMany();
  await prisma.user.deleteMany();

  const demoPasswordHash = await bcrypt.hash('Demo1234', 10);
  const adminPasswordHash = await bcrypt.hash('Admin1234', 10);

  await prisma.user.create({
    data: {
      role: 'admin',
      email: 'admin@foodbridge.demo',
      passwordHash: adminPasswordHash,
      fullName: 'FoodBridge Demo Admin',
      phone: '+91 00000 00001',
      address: 'Bengaluru HQ',
      area: 'Bengaluru',
      status: 'active',
      isDemo: true,
    },
  });

  const donorsData = [
    { key: 'D1', fullName: 'Sample Home Kitchen – Meera R.', donorType: 'Individual', area: 'Indiranagar', pinCode: '560038', email: 'sample.donor1@example.com', phone: '+91 00000 10001' },
    { key: 'D2', fullName: 'Sample Green Leaf Caterers', donorType: 'Caterer', organizationName: 'Sample Green Leaf Caterers', area: 'Koramangala', pinCode: '560034', email: 'sample.donor2@example.com', phone: '+91 00000 10002' },
    { key: 'D3', fullName: 'Sample Morning Oven Bakery', donorType: 'Other', organizationName: 'Sample Morning Oven Bakery', area: 'Jayanagar', pinCode: '560011', email: 'sample.donor3@example.com', phone: '+91 00000 10003' },
    { key: 'D4', fullName: 'Sample Orchid Banquet Hall', donorType: 'Event Host', organizationName: 'Sample Orchid Banquet Hall', area: 'Whitefield', pinCode: '560066', email: 'sample.donor4@example.com', phone: '+91 00000 10004' },
    { key: 'D5', fullName: 'Sample Fresh Basket Grocers', donorType: 'Grocery or Shop', organizationName: 'Sample Fresh Basket Grocers', area: 'HSR Layout', pinCode: '560102', email: 'sample.donor5@example.com', phone: '+91 00000 10005' },
  ];

  const donors = {};
  for (const d of donorsData) {
    donors[d.key] = await prisma.user.create({
      data: {
        role: 'donor',
        email: d.email,
        passwordHash: demoPasswordHash,
        fullName: d.fullName,
        phone: d.phone,
        address: `${d.area}, Bengaluru ${d.pinCode}`,
        area: d.area,
        pinCode: d.pinCode,
        status: 'active',
        isDemo: true,
        donorProfile: { create: { donorType: d.donorType, organizationName: d.organizationName || null } },
      },
    });
  }

  const ngosData = [
    { key: 'N1', ngoName: 'Sample Meals Trust', orgType: 'Trust', regNo: 'SAMPLE-REG-0001', area: 'Malleshwaram', pinCode: '560003', areasServed: 'Malleshwaram, Rajajinagar, Shivajinagar, Yeshwanthpur', verificationStatus: 'approved', email: 'sample.ngo1@example.com', phone: '+91 00000 20001' },
    { key: 'N2', ngoName: 'Sample Community Kitchen Society', orgType: 'Society', regNo: 'SAMPLE-REG-0002', area: 'Basavanagudi', pinCode: '560004', areasServed: 'Basavanagudi, Jayanagar, JP Nagar, Banashankari', verificationStatus: 'approved', email: 'sample.ngo2@example.com', phone: '+91 00000 20002' },
    { key: 'N3', ngoName: 'Sample Hope Foundation', orgType: 'Charity', regNo: 'SAMPLE-REG-0003', area: 'Koramangala', pinCode: '560095', areasServed: 'Koramangala, HSR Layout, BTM Layout, Indiranagar, Frazer Town', verificationStatus: 'approved', email: 'sample.ngo3@example.com', phone: '+91 00000 20003' },
    { key: 'N4', ngoName: 'Sample Neighbourhood Care Group', orgType: 'Community Group', regNo: 'SAMPLE-REG-0004', area: 'Whitefield', pinCode: '560066', areasServed: 'Whitefield, Marathahalli', verificationStatus: 'submitted', email: 'sample.ngo4@example.com', phone: '+91 00000 20004' },
    { key: 'N5', ngoName: 'Sample Seva Circle', orgType: 'Society', regNo: 'SAMPLE-REG-0005', area: 'Yelahanka', pinCode: '560064', areasServed: 'Yelahanka, Hebbal', verificationStatus: 'more_info_needed', decisionReason: 'registration certificate unclear', email: 'sample.ngo5@example.com', phone: '+91 00000 20005' },
  ];

  const AREA_COORDS = {
    Indiranagar: [12.9784, 77.6408],
    Koramangala: [12.9352, 77.6245],
    Jayanagar: [12.9308, 77.5838],
    Whitefield: [12.9698, 77.75],
    'HSR Layout': [12.9116, 77.6389],
    Malleshwaram: [13.0031, 77.5643],
    Basavanagudi: [12.9406, 77.5738],
    Yelahanka: [13.1007, 77.5963],
  };

  const ngos = {};
  for (const n of ngosData) {
    const [lat, lng] = AREA_COORDS[n.area] || [12.9716, 77.5946];
    ngos[n.key] = await prisma.user.create({
      data: {
        role: 'ngo',
        email: n.email,
        passwordHash: demoPasswordHash,
        fullName: `${n.ngoName} Coordinator`,
        phone: n.phone,
        address: `${n.area}, Bengaluru ${n.pinCode}`,
        area: n.area,
        pinCode: n.pinCode,
        latitude: lat,
        longitude: lng,
        status: 'active',
        isDemo: true,
        ngoProfile: {
          create: {
            ngoName: n.ngoName,
            registrationNumber: n.regNo,
            orgType: n.orgType,
            yearEstablished: '2018',
            contactPersonName: `${n.ngoName} Coordinator`,
            officeAddress: `${n.area}, ${n.pinCode}`,
            areasServed: n.areasServed,
            pickupCapacity: '2 delivery vans and 6 volunteers',
            verificationStatus: n.verificationStatus,
            decisionReason: n.decisionReason || null,
            reviewedAt: n.verificationStatus === 'approved' ? new Date('2026-12-10T10:00:00Z') : null,
          },
        },
      },
    });
  }

  const futureDays = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000);

  const donationsData = [
    { code: 'FB-1001', donorKey: 'D2', ngoKey: 'N3', foodName: 'Rice, sambar and vegetable curry', foodCategory: 'Cooked Meals', foodType: 'Vegetarian', quantity: '60', unit: 'Meals', storageCondition: 'Hot', allergens: '', preparedAt: new Date('2026-12-11T12:00:00+05:30'), safeToEatUntil: new Date('2026-12-11T18:00:00+05:30'), pickupArea: 'Koramangala', pickupPin: '560034', pickupWindowStart: new Date('2026-12-11T14:00:00+05:30'), pickupWindowEnd: new Date('2026-12-11T15:30:00+05:30'), status: 'Delivered', listedAt: new Date('2026-12-11T12:15:00+05:30'), acceptedAt: new Date('2026-12-11T12:40:00+05:30'), onTheWayAt: new Date('2026-12-11T13:50:00+05:30'), collectedAt: new Date('2026-12-11T14:30:00+05:30'), deliveredAt: new Date('2026-12-11T16:15:00+05:30') },
    { code: 'FB-1002', donorKey: 'D3', ngoKey: 'N2', foodName: 'Bread loaves (40) and buns (30)', foodCategory: 'Bakery Items', foodType: 'Vegetarian', quantity: '70', unit: 'Pieces', storageCondition: 'Room temperature', allergens: 'Gluten, Milk', preparedAt: new Date('2026-12-12T06:00:00+05:30'), safeToEatUntil: new Date('2026-12-12T20:00:00+05:30'), pickupArea: 'Jayanagar', pickupPin: '560011', pickupWindowStart: new Date('2026-12-12T18:00:00+05:30'), pickupWindowEnd: new Date('2026-12-12T19:00:00+05:30'), status: 'Delivered', listedAt: new Date('2026-12-12T08:00:00+05:30'), acceptedAt: new Date('2026-12-12T09:10:00+05:30'), onTheWayAt: new Date('2026-12-12T17:45:00+05:30'), collectedAt: new Date('2026-12-12T18:20:00+05:30'), deliveredAt: new Date('2026-12-12T19:15:00+05:30') },
    { code: 'FB-1003', donorKey: 'D5', ngoKey: 'N3', foodName: 'Tomato, onion, carrot and beans', foodCategory: 'Raw Vegetables or Fruits', foodType: 'Vegetarian', quantity: '25', unit: 'Kg', storageCondition: 'Room temperature', allergens: '', preparedAt: new Date('2026-12-12T08:00:00+05:30'), safeToEatUntil: futureDays(2), pickupArea: 'HSR Layout', pickupPin: '560102', pickupWindowStart: new Date('2026-12-12T16:00:00+05:30'), pickupWindowEnd: new Date('2026-12-12T18:00:00+05:30'), status: 'Collected', listedAt: new Date('2026-12-12T09:00:00+05:30'), acceptedAt: new Date('2026-12-12T10:30:00+05:30'), onTheWayAt: new Date('2026-12-12T15:50:00+05:30'), collectedAt: new Date('2026-12-12T16:40:00+05:30') },
    { code: 'FB-1004', donorKey: 'D4', ngoKey: null, foodName: 'Veg pulao, raita and paneer curry', foodCategory: 'Cooked Meals', foodType: 'Vegetarian', quantity: '80', unit: 'Meals', storageCondition: 'Hot', allergens: 'Milk', preparedAt: new Date('2026-12-12T19:30:00+05:30'), safeToEatUntil: new Date('2026-12-12T23:30:00+05:30'), pickupArea: 'Whitefield', pickupPin: '560066', pickupWindowStart: new Date('2026-12-12T21:30:00+05:30'), pickupWindowEnd: new Date('2026-12-12T22:30:00+05:30'), status: 'Expired', statusNote: 'Expired, no NGO available in time', listedAt: new Date('2026-12-12T19:45:00+05:30'), expiredAt: new Date('2026-12-12T23:30:00+05:30') },
    { code: 'FB-1005', donorKey: 'D1', ngoKey: 'N3', foodName: 'Lemon rice and curd rice', foodCategory: 'Cooked Meals', foodType: 'Vegetarian', quantity: '15', unit: 'Meals', storageCondition: 'Room temperature', allergens: 'Milk', preparedAt: new Date('2026-12-13T11:00:00+05:30'), safeToEatUntil: futureDays(1), pickupArea: 'Indiranagar', pickupPin: '560038', pickupWindowStart: new Date(Date.now() + 2 * 60 * 60 * 1000), pickupWindowEnd: new Date(Date.now() + 4 * 60 * 60 * 1000), status: 'Accepted', listedAt: new Date('2026-12-13T11:15:00+05:30'), acceptedAt: new Date('2026-12-13T11:45:00+05:30') },
    { code: 'FB-1006', donorKey: 'D2', ngoKey: 'N2', foodName: 'Vegetable biryani and raita', foodCategory: 'Cooked Meals', foodType: 'Vegetarian', quantity: '100', unit: 'Meals', storageCondition: 'Hot', allergens: 'Milk', preparedAt: new Date('2026-12-13T13:00:00+05:30'), safeToEatUntil: futureDays(1), pickupArea: 'Koramangala', pickupPin: '560034', pickupWindowStart: new Date(Date.now() + 1 * 60 * 60 * 1000), pickupWindowEnd: new Date(Date.now() + 3 * 60 * 60 * 1000), status: 'On the Way', listedAt: new Date('2026-12-13T13:10:00+05:30'), acceptedAt: new Date('2026-12-13T13:30:00+05:30'), onTheWayAt: new Date('2026-12-13T14:40:00+05:30') },
    { code: 'FB-1007', donorKey: 'D3', ngoKey: null, foodName: 'Sealed cake slices (best before 20 Dec)', foodCategory: 'Bakery Items', foodType: 'Contains egg', quantity: '36', unit: 'Packets', storageCondition: 'Room temperature', allergens: 'Gluten, Milk, Egg', preparedAt: new Date('2026-12-12T10:00:00+05:30'), safeToEatUntil: futureDays(3), pickupArea: 'Jayanagar', pickupPin: '560011', pickupWindowStart: futureDays(1), pickupWindowEnd: futureDays(1.2), status: 'Pending', listedAt: new Date('2026-12-13T09:00:00+05:30') },
    { code: 'FB-1008', donorKey: 'D5', ngoKey: null, foodName: 'Sealed rice (20 kg) and pulses (10 kg)', foodCategory: 'Grains and Pulses', foodType: 'Vegetarian', quantity: '30', unit: 'Kg', storageCondition: 'Room temperature', allergens: '', preparedAt: new Date('2026-12-12T09:00:00+05:30'), safeToEatUntil: futureDays(14), pickupArea: 'HSR Layout', pickupPin: '560102', pickupWindowStart: futureDays(1), pickupWindowEnd: futureDays(1.2), status: 'Pending', listedAt: new Date('2026-12-13T09:30:00+05:30') },
    { code: 'FB-1009', donorKey: 'D4', ngoKey: null, foodName: 'Chapati, dal and mixed vegetable', foodCategory: 'Cooked Meals', foodType: 'Vegetarian', quantity: '120', unit: 'Meals', storageCondition: 'Hot', allergens: 'Gluten', preparedAt: new Date('2026-12-14T11:30:00+05:30'), safeToEatUntil: futureDays(2), pickupArea: 'Whitefield', pickupPin: '560066', pickupWindowStart: futureDays(0.5), pickupWindowEnd: futureDays(0.7), status: 'Pending', statusNote: 'Pending (no verified NGO nearby yet)', listedAt: new Date('2026-12-14T11:40:00+05:30') },
    { code: 'FB-1010', donorKey: 'D1', ngoKey: null, foodName: 'Chapati and dal', foodCategory: 'Cooked Meals', foodType: 'Vegetarian', quantity: '12', unit: 'Meals', storageCondition: 'Room temperature', allergens: 'Gluten', preparedAt: new Date('2026-12-13T10:00:00+05:30'), safeToEatUntil: new Date('2026-12-13T16:00:00+05:30'), pickupArea: 'Indiranagar', pickupPin: '560038', pickupWindowStart: new Date('2026-12-13T12:00:00+05:30'), pickupWindowEnd: new Date('2026-12-13T13:00:00+05:30'), status: 'Cancelled', statusNote: 'Cancelled by donor (plans changed)', listedAt: new Date('2026-12-13T10:15:00+05:30'), cancelledAt: new Date('2026-12-13T11:00:00+05:30') },
    { code: 'FB-1011', donorKey: 'D2', ngoKey: null, foodName: 'Bananas and apples', foodCategory: 'Raw Vegetables or Fruits', foodType: 'Vegetarian', quantity: '15', unit: 'Kg', storageCondition: 'Room temperature', allergens: '', preparedAt: new Date('2026-12-13T09:00:00+05:30'), safeToEatUntil: futureDays(4), pickupArea: 'Koramangala', pickupPin: '560034', pickupWindowStart: futureDays(0.5), pickupWindowEnd: futureDays(0.8), status: 'Pending', listedAt: new Date('2026-12-13T09:45:00+05:30') },
    { code: 'FB-1012', donorKey: 'D5', ngoKey: 'N3', foodName: 'Sealed milk packets (500 ml)', foodCategory: 'Dairy', foodType: 'Vegetarian', quantity: '30', unit: 'Packets', storageCondition: 'Refrigerated', allergens: 'Milk', preparedAt: new Date('2026-12-08T08:00:00+05:30'), safeToEatUntil: new Date('2026-12-12T20:00:00+05:30'), pickupArea: 'HSR Layout', pickupPin: '560102', pickupWindowStart: new Date('2026-12-10T15:00:00+05:30'), pickupWindowEnd: new Date('2026-12-10T17:00:00+05:30'), status: 'Delivered', listedAt: new Date('2026-12-10T10:00:00+05:30'), acceptedAt: new Date('2026-12-10T11:00:00+05:30'), onTheWayAt: new Date('2026-12-10T14:50:00+05:30'), collectedAt: new Date('2026-12-10T15:30:00+05:30'), deliveredAt: new Date('2026-12-10T16:45:00+05:30') },
  ];

  for (const item of donationsData) {
    const donor = donors[item.donorKey];
    const ngo = item.ngoKey ? ngos[item.ngoKey] : null;
    const [dLat, dLng] = AREA_COORDS[item.pickupArea] || [12.9716, 77.5946];
    await prisma.donation.create({
      data: {
        code: item.code,
        donorId: donor.id,
        acceptedNgoId: ngo ? ngo.id : null,
        foodName: item.foodName,
        foodCategory: item.foodCategory,
        foodType: item.foodType,
        quantity: item.quantity,
        unit: item.unit,
        preparedAt: item.preparedAt,
        safeToEatUntil: item.safeToEatUntil,
        storageCondition: item.storageCondition,
        allergens: item.allergens,
        pickupAddress: `${item.pickupArea}, Bengaluru ${item.pickupPin}`,
        pickupArea: item.pickupArea,
        pickupPin: item.pickupPin,
        latitude: dLat,
        longitude: dLng,
        pickupWindowStart: item.pickupWindowStart,
        pickupWindowEnd: item.pickupWindowEnd,
        contactPerson: donor.fullName,
        contactPhone: donor.phone,
        packaging: 'Clean sealed containers',
        safetyChecklistConfirmed: true,
        isDraft: false,
        status: item.status,
        statusNote: item.statusNote || null,
        listedAt: item.listedAt,
        acceptedAt: item.acceptedAt || null,
        onTheWayAt: item.onTheWayAt || null,
        collectedAt: item.collectedAt || null,
        deliveredAt: item.deliveredAt || null,
        cancelledAt: item.cancelledAt || null,
        expiredAt: item.expiredAt || null,
        isDemo: true,
      },
    });
  }

  const requestsData = [
    { code: 'RQ-2001', name: 'Asha K.', email: 'asha.k@example.com', phone: '+91 00000 30001', area: 'Shivajinagar', pinCode: '560001', peopleCount: 4, peopleNotes: '4 (2 adults, 2 children)', foodPreference: 'Vegetarian', neededDate: new Date('2026-12-12T12:00:00+05:30'), status: 'Completed', ngoKey: 'N1' },
    { code: 'RQ-2002', name: 'Ravi S.', email: 'ravi.s@example.com', phone: '+91 00000 30002', area: 'Rajajinagar', pinCode: '560010', peopleCount: 2, peopleNotes: '2', foodPreference: 'No preference', neededDate: new Date('2026-12-13T12:00:00+05:30'), status: 'NGO Matched', ngoKey: 'N1' },
    { code: 'RQ-2003', name: 'Lakshmi P.', email: 'lakshmi.p@example.com', phone: '+91 00000 30003', area: 'JP Nagar', pinCode: '560078', peopleCount: 5, peopleNotes: '5', foodPreference: 'Vegetarian', neededDate: new Date('2026-12-13T12:00:00+05:30'), status: 'Ready for Pickup', ngoKey: 'N2' },
    { code: 'RQ-2004', name: 'Imran A.', email: 'imran.a@example.com', phone: '+91 00000 30004', area: 'Frazer Town', pinCode: '560005', peopleCount: 3, peopleNotes: '3', foodPreference: 'Soft food needed (elderly member)', neededDate: new Date('2026-12-13T12:00:00+05:30'), status: 'NGO Matched', ngoKey: 'N3' },
    { code: 'RQ-2005', name: 'Kavitha M.', email: 'kavitha.m@example.com', phone: '+91 00000 30005', area: 'BTM Layout', pinCode: '560076', peopleCount: 6, peopleNotes: '6', foodPreference: 'Vegetarian', neededDate: futureDays(1), status: 'Request Received', ngoKey: null },
    { code: 'RQ-2006', name: 'Suresh N.', email: 'suresh.n@example.com', phone: '+91 00000 30006', area: 'Whitefield', pinCode: '560066', peopleCount: 3, peopleNotes: '3', foodPreference: 'No preference', neededDate: new Date('2026-12-13T12:00:00+05:30'), status: 'Could Not Be Matched', statusNote: 'Could Not Be Matched (no verified NGO in area yet)', ngoKey: null },
    { code: 'RQ-2007', name: 'Divya R.', email: 'divya.r@example.com', phone: '+91 00000 30007', area: 'Yelahanka', pinCode: '560064', peopleCount: 4, peopleNotes: '4', foodPreference: 'Vegetarian, no onion or garlic', neededDate: futureDays(1), status: 'Request Received', ngoKey: null },
    { code: 'RQ-2008', name: 'Mohan T.', email: 'mohan.t@example.com', phone: '+91 00000 30008', area: 'Basavanagudi', pinCode: '560004', peopleCount: 2, peopleNotes: '2 (elderly couple)', foodPreference: 'Soft food needed', neededDate: new Date('2026-12-13T12:00:00+05:30'), status: 'Food on the Way', ngoKey: 'N2' },
  ];

  for (const r of requestsData) {
    const recipient = await prisma.user.create({
      data: {
        role: 'recipient',
        email: r.email,
        passwordHash: demoPasswordHash,
        fullName: r.name,
        phone: r.phone,
        address: `${r.area}, ${r.pinCode}`,
        area: r.area,
        pinCode: r.pinCode,
        status: 'active',
        isDemo: true,
        recipientProfile: { create: { defaultPeopleCount: r.peopleCount, foodPreference: r.foodPreference } },
      },
    });

    await prisma.recipientRequest.create({
      data: {
        code: r.code,
        recipientId: recipient.id,
        matchedNgoId: r.ngoKey ? ngos[r.ngoKey].id : null,
        peopleCount: r.peopleCount,
        peopleNotes: r.peopleNotes,
        neededWhen: 'Today',
        neededDate: r.neededDate,
        area: r.area,
        pinCode: r.pinCode,
        foodPreference: r.foodPreference,
        status: r.status,
        statusNote: r.statusNote || null,
        isDemo: true,
      },
    });
  }

  console.log('Seed completed: 5 donors, 5 NGOs, 12 donations, 8 recipient requests, 1 admin.');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
