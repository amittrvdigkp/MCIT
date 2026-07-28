require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Branch = require('./models/Branch');
const Course = require('./models/Course');
const SystemSettings = require('./models/SystemSettings');

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected');

    // Clear existing data
    await User.deleteMany({});
    await Branch.deleteMany({});
    await Course.deleteMany({});
    await SystemSettings.deleteMany({});

    console.log('Cleared existing data');

    // Create Branch
    const branch = await Branch.create({
      name: 'Main Branch',
      code: 'MAIN',
      address: {
        street: '123 Tech Street',
        city: 'Mumbai',
        state: 'Maharashtra',
        zipCode: '400001',
        country: 'India'
      },
      phone: '+91 9876543210',
      email: 'main@mcit.com'
    });
    console.log('Created branch:', branch.name);

    // Create Users
    const users = [
      {
        name: 'Super Admin',
        email: 'admin@mcit.com',
        password: 'admin123',
        phone: '+91 9876543211',
        role: 'super_admin',
        branch: branch._id
      },
      {
        name: 'Branch Admin',
        email: 'branch@mcit.com',
        password: 'branch123',
        phone: '+91 9876543212',
        role: 'branch_admin',
        branch: branch._id
      },
      {
        name: 'Receptionist',
        email: 'reception@mcit.com',
        password: 'reception123',
        phone: '+91 9876543213',
        role: 'receptionist',
        branch: branch._id
      },
      {
        name: 'Faculty',
        email: 'faculty@mcit.com',
        password: 'faculty123',
        phone: '+91 9876543214',
        role: 'faculty',
        branch: branch._id
      },
      {
        name: 'Accountant',
        email: 'accountant@mcit.com',
        password: 'accountant123',
        phone: '+91 9876543215',
        role: 'accountant',
        branch: branch._id
      }
    ];

    const createdUsers = [];
    for (const userData of users) {
      const user = await User.create(userData);
      createdUsers.push(user);
    }
    console.log(`Created ${createdUsers.length} users`);

    // Create Courses
    const courses = [
      {
        name: 'Full Stack Web Development',
        code: 'FSWD001',
        description: 'Complete web development course covering frontend and backend technologies',
        duration: { value: 6, unit: 'months' },
        fees: { actual: 45000, discounted: 40000 },
        syllabus: [
          { module: 'HTML & CSS', topics: ['HTML5', 'CSS3', 'Responsive Design'], duration: '2 weeks' },
          { module: 'JavaScript', topics: ['ES6+', 'DOM Manipulation', 'Async JS'], duration: '3 weeks' },
          { module: 'React', topics: ['Components', 'Hooks', 'Redux'], duration: '4 weeks' },
          { module: 'Node.js', topics: ['Express', 'MongoDB', 'REST APIs'], duration: '4 weeks' }
        ],
        eligibility: ['Basic Computer Knowledge'],
        certificationType: 'certificate',
        category: 'programming',
        branch: branch._id,
        prerequisites: ['Basic computer skills'],
        careerOpportunities: ['Frontend Developer', 'Backend Developer', 'Full Stack Developer']
      },
      {
        name: 'Python Programming',
        code: 'PYTH001',
        description: 'Learn Python from basics to advanced concepts',
        duration: { value: 3, unit: 'months' },
        fees: { actual: 25000, discounted: 22000 },
        syllabus: [
          { module: 'Python Basics', topics: ['Variables', 'Data Types', 'Control Flow'], duration: '2 weeks' },
          { module: 'Advanced Python', topics: ['OOP', 'File Handling', 'Exceptions'], duration: '3 weeks' },
          { module: 'Python Libraries', topics: ['NumPy', 'Pandas', 'Matplotlib'], duration: '4 weeks' }
        ],
        eligibility: ['Basic Computer Knowledge'],
        certificationType: 'certificate',
        category: 'programming',
        branch: branch._id,
        prerequisites: ['Basic computer skills'],
        careerOpportunities: ['Python Developer', 'Data Analyst', 'Backend Developer']
      },
      {
        name: 'Graphic Design',
        code: 'GRPH001',
        description: 'Master graphic design tools and principles',
        duration: { value: 4, unit: 'months' },
        fees: { actual: 30000, discounted: 27000 },
        syllabus: [
          { module: 'Design Principles', topics: ['Color Theory', 'Typography', 'Layout'], duration: '2 weeks' },
          { module: 'Photoshop', topics: ['Image Editing', 'Layers', 'Filters'], duration: '4 weeks' },
          { module: 'Illustrator', topics: ['Vector Graphics', 'Logo Design', 'Illustrations'], duration: '4 weeks' }
        ],
        eligibility: ['Basic Computer Knowledge'],
        certificationType: 'certificate',
        category: 'design',
        branch: branch._id,
        prerequisites: ['Creativity', 'Basic computer skills'],
        careerOpportunities: ['Graphic Designer', 'UI Designer', 'Brand Designer']
      },
      {
        name: 'Data Science with ML',
        code: 'DSML001',
        description: 'Comprehensive data science and machine learning course',
        duration: { value: 6, unit: 'months' },
        fees: { actual: 55000, discounted: 50000 },
        syllabus: [
          { module: 'Statistics', topics: ['Descriptive', 'Inferential', 'Probability'], duration: '3 weeks' },
          { module: 'Machine Learning', topics: ['Supervised', 'Unsupervised', 'Deep Learning'], duration: '6 weeks' },
          { module: 'Projects', topics: ['Real-world Projects', 'Case Studies'], duration: '4 weeks' }
        ],
        eligibility: ['Mathematics', 'Programming Knowledge'],
        certificationType: 'certificate',
        category: 'data_science',
        branch: branch._id,
        prerequisites: ['Python', 'Statistics'],
        careerOpportunities: ['Data Scientist', 'ML Engineer', 'Data Analyst']
      },
      {
        name: 'Hardware & Networking',
        code: 'HWNT001',
        description: 'Learn computer hardware and networking fundamentals',
        duration: { value: 3, unit: 'months' },
        fees: { actual: 20000, discounted: 18000 },
        syllabus: [
          { module: 'Computer Hardware', topics: ['Components', 'Assembly', 'Troubleshooting'], duration: '3 weeks' },
          { module: 'Networking', topics: ['TCP/IP', 'LAN/WAN', 'Routing'], duration: '4 weeks' },
          { module: 'Security', topics: ['Firewalls', 'VPN', 'Best Practices'], duration: '2 weeks' }
        ],
        eligibility: ['Basic Computer Knowledge'],
        certificationType: 'certificate',
        category: 'hardware',
        branch: branch._id,
        prerequisites: ['Basic computer skills'],
        careerOpportunities: ['Hardware Engineer', 'Network Administrator', 'IT Support']
      }
    ];

    const createdCourses = await Course.insertMany(courses);
    console.log(`Created ${createdCourses.length} courses`);

    // Create System Settings
    const settings = await SystemSettings.create({
      institute: {
        name: 'MCIT Institute',
        address: {
          street: '123 Tech Street',
          city: 'Mumbai',
          state: 'Maharashtra',
          zipCode: '400001',
          country: 'India'
        },
        phone: '+91 9876543210',
        email: 'info@mcit.com',
        website: 'www.mcit.com',
        gstNumber: '27AAAAA0000A1Z5',
        panNumber: 'AAAAA0000A'
      },
      fee: {
        lateFeePercentage: 5,
        gracePeriodDays: 7,
        defaultPaymentType: 'lump_sum'
      },
      notifications: {
        emailEnabled: true,
        smsEnabled: false,
        followUpReminderDays: 3,
        feeReminderDays: 7,
        renewalReminderDays: 30
      },
      backup: {
        autoBackupEnabled: true,
        backupFrequency: 'daily'
      },
      branch: branch._id
    });
    console.log('Created system settings');

    console.log('\n=== Database Seeded Successfully ===');
    console.log('\nDefault Login Credentials:');
    console.log('=============================');
    createdUsers.forEach(user => {
      console.log(`${user.role.replace('_', ' ').toUpperCase()}: ${user.email} / ${user.password.replace('123', '***')}`);
    });
    console.log('\nNote: All passwords end with "123"');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
