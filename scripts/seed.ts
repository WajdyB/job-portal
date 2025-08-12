import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seeding...')

  // Clear existing data (optional - uncomment if you want to start fresh)
  // await prisma.bookmark.deleteMany()
  // await prisma.application.deleteMany()
  // await prisma.job.deleteMany()
  // await prisma.employerProfile.deleteMany()
  // await prisma.jobSeekerProfile.deleteMany()
  // await prisma.user.deleteMany()

  // Create demo users
  const user1 = await prisma.user.upsert({
    where: { email: 'john@example.com' },
    update: {},
    create: {
      id: 'user1',
      name: 'John Doe',
      email: 'john@example.com',
      role: 'JOB_SEEKER',
    },
  })

  const user2 = await prisma.user.upsert({
    where: { email: 'jane@example.com' },
    update: {},
    create: {
      id: 'user2',
      name: 'Jane Smith',
      email: 'jane@example.com',
      role: 'EMPLOYER',
    },
  })

  const user3 = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      id: 'user3',
      name: 'Admin User',
      email: 'admin@example.com',
      role: 'ADMIN',
    },
  })

  const user4 = await prisma.user.upsert({
    where: { email: 'alice@example.com' },
    update: {},
    create: {
      id: 'user4',
      name: 'Alice Johnson',
      email: 'alice@example.com',
      role: 'JOB_SEEKER',
    },
  })

  const user5 = await prisma.user.upsert({
    where: { email: 'bob@example.com' },
    update: {},
    create: {
      id: 'user5',
      name: 'Bob Wilson',
      email: 'bob@example.com',
      role: 'EMPLOYER',
    },
  })

  console.log('✅ Users created')

  // Create job seeker profiles
  const profile1 = await prisma.jobSeekerProfile.upsert({
    where: { userId: user1.id },
    update: {},
    create: {
      id: 'profile1',
      userId: user1.id,
      bio: 'Experienced software developer with 5+ years in web development',
      skills: ['JavaScript', 'React', 'Node.js', 'TypeScript'],
      experience: '5 years as Full Stack Developer at TechCorp',
      education: 'BS Computer Science - MIT',
      location: 'San Francisco, CA',
      phone: '+1-555-0101',
    },
  })

  const profile2 = await prisma.jobSeekerProfile.upsert({
    where: { userId: user4.id },
    update: {},
    create: {
      id: 'profile2',
      userId: user4.id,
      bio: 'Frontend developer passionate about user experience',
      skills: ['React', 'Vue.js', 'CSS', 'HTML'],
      experience: '3 years as Frontend Developer',
      education: 'BS Web Design - Stanford',
      location: 'New York, NY',
      phone: '+1-555-0102',
    },
  })

  console.log('✅ Job seeker profiles created')

  // Create companies
  const company1 = await prisma.company.upsert({
    where: { id: 'company1' },
    update: {},
    create: {
      id: 'company1',
      name: 'TechStart Inc',
      description: 'Innovative startup focused on AI solutions',
      website: 'https://techstart.com',
      location: 'San Francisco, CA',
      phone: '+1-555-0201',
      industry: 'Technology',
      companySize: '50-100',
      foundedYear: 2020,
    },
  })

  const company2 = await prisma.company.upsert({
    where: { id: 'company2' },
    update: {},
    create: {
      id: 'company2',
      name: 'Global Solutions Ltd',
      description: 'Enterprise software solutions provider',
      website: 'https://globalsolutions.com',
      location: 'New York, NY',
      phone: '+1-555-0202',
      industry: 'Software',
      companySize: '500+',
      foundedYear: 1995,
    },
  })

  console.log('✅ Companies created')

  // Create employer profiles
  const employer1 = await prisma.employerProfile.upsert({
    where: { userId: user2.id },
    update: {},
    create: {
      id: 'employer1',
      userId: user2.id,
      companyId: company1.id,
      position: 'HR Manager',
      isPrimary: true,
    },
  })

  const employer2 = await prisma.employerProfile.upsert({
    where: { userId: user5.id },
    update: {},
    create: {
      id: 'employer2',
      userId: user5.id,
      companyId: company2.id,
      position: 'Recruitment Director',
      isPrimary: true,
    },
  })

  console.log('✅ Employer profiles created')

  // Create jobs
  const job1 = await prisma.job.upsert({
    where: { id: 'job1' },
    update: {},
    create: {
      id: 'job1',
      title: 'Senior Full Stack Developer',
      description: 'We are looking for an experienced full stack developer to join our growing team. You will work on cutting-edge projects using modern technologies.',
      requirements: ['5+ years experience', 'React/Next.js', 'Node.js', 'PostgreSQL'],
      location: 'San Francisco, CA',
      type: 'FULL_TIME',
      category: 'Engineering',
      salaryMin: 120000,
      salaryMax: 180000,
      isRemote: true,
      status: 'ACTIVE',
      companyId: company1.id,
    },
  })

  const job2 = await prisma.job.upsert({
    where: { id: 'job2' },
    update: {},
    create: {
      id: 'job2',
      title: 'Frontend Developer',
      description: 'Join our team as a frontend developer and help create amazing user experiences for our customers.',
      requirements: ['3+ years experience', 'React', 'TypeScript', 'CSS'],
      location: 'New York, NY',
      type: 'FULL_TIME',
      category: 'Engineering',
      salaryMin: 80000,
      salaryMax: 120000,
      isRemote: false,
      status: 'ACTIVE',
      companyId: company2.id,
    },
  })

  const job3 = await prisma.job.upsert({
    where: { id: 'job3' },
    update: {},
    create: {
      id: 'job3',
      title: 'UI/UX Designer',
      description: 'We need a creative UI/UX designer to help design intuitive and beautiful interfaces.',
      requirements: ['Portfolio required', 'Figma', 'Adobe Creative Suite', 'User Research'],
      location: 'Remote',
      type: 'FULL_TIME',
      category: 'Design',
      salaryMin: 70000,
      salaryMax: 100000,
      isRemote: true,
      status: 'ACTIVE',
      companyId: company1.id,
    },
  })

  const job4 = await prisma.job.upsert({
    where: { id: 'job4' },
    update: {},
    create: {
      id: 'job4',
      title: 'DevOps Engineer',
      description: 'Looking for a DevOps engineer to help scale our infrastructure and improve deployment processes.',
      requirements: ['AWS/Azure experience', 'Docker', 'Kubernetes', 'CI/CD'],
      location: 'San Francisco, CA',
      type: 'FULL_TIME',
      category: 'Engineering',
      salaryMin: 130000,
      salaryMax: 170000,
      isRemote: true,
      status: 'ACTIVE',
      companyId: company1.id,
    },
  })

  const job5 = await prisma.job.upsert({
    where: { id: 'job5' },
    update: {},
    create: {
      id: 'job5',
      title: 'Marketing Intern',
      description: 'Great opportunity for students to gain experience in digital marketing.',
      requirements: ['Currently enrolled in college', 'Social media knowledge', 'Content creation'],
      location: 'New York, NY',
      type: 'INTERNSHIP',
      category: 'Marketing',
      salaryMin: 15,
      salaryMax: 20,
      isRemote: false,
      status: 'ACTIVE',
      companyId: company2.id,
    },
  })

  console.log('✅ Jobs created')

  // Create sample applications
  const app1 = await prisma.application.upsert({
    where: { id: 'app1' },
    update: {},
    create: {
      id: 'app1',
      jobId: job1.id,
      userId: user1.id,
      coverLetter: 'I am very interested in this position and believe my experience aligns well with your requirements.',
      status: 'PENDING',
    },
  })

  const app2 = await prisma.application.upsert({
    where: { id: 'app2' },
    update: {},
    create: {
      id: 'app2',
      jobId: job2.id,
      userId: user4.id,
      coverLetter: 'I would love to contribute to your frontend team with my React expertise.',
      status: 'SHORTLISTED',
    },
  })

  console.log('✅ Applications created')

  // Create sample bookmarks
  const bookmark1 = await prisma.bookmark.upsert({
    where: { id: 'bookmark1' },
    update: {},
    create: {
      id: 'bookmark1',
      jobId: job3.id,
      userId: user1.id,
    },
  })

  const bookmark2 = await prisma.bookmark.upsert({
    where: { id: 'bookmark2' },
    update: {},
    create: {
      id: 'bookmark2',
      jobId: job4.id,
      userId: user4.id,
    },
  })

  console.log('✅ Bookmarks created')

  console.log('🎉 Database seeding completed successfully!')
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
