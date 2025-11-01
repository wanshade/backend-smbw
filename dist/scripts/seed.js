"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const password_1 = require("../utils/password");
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('🌱 Starting database seeding...');
    // Skip cleanup for now - we'll create data without clearing existing data
    console.log('⏭️  Skipping cleanup for MongoDB compatibility');
    // Create sample users
    const adminPassword = await (0, password_1.hashPassword)('Admin123!');
    const editorPassword = await (0, password_1.hashPassword)('Editor123!');
    const userPassword = await (0, password_1.hashPassword)('User123!');
    const admin = await prisma.user.create({
        data: {
            email: 'admin@sumbawago.com',
            username: 'admin',
            password: adminPassword,
            fullName: 'Admin SumbawaGo',
            role: 'ADMIN',
            isActive: true
        }
    });
    const editor = await prisma.user.create({
        data: {
            email: 'editor@sumbawago.com',
            username: 'editor',
            password: editorPassword,
            fullName: 'Editor SumbawaGo',
            role: 'EDITOR',
            isActive: true
        }
    });
    const user = await prisma.user.create({
        data: {
            email: 'user@sumbawago.com',
            username: 'user',
            password: userPassword,
            fullName: 'User SumbawaGo',
            role: 'USER',
            isActive: true
        }
    });
    console.log('👥 Created sample users');
    // Create sample news articles
    const newsData = [
        {
            title: 'Sumbawa Island Tourism Sees Record Growth in 2024',
            slug: 'sumbawa-island-tourism-record-growth-2024',
            excerpt: 'Tourism in Sumbawa Island has experienced unprecedented growth this year, with visitor numbers up by 45% compared to 2023.',
            content: `The beautiful island of Sumbawa has witnessed remarkable tourism growth in 2024, establishing itself as one of Indonesia's emerging travel destinations. According to recent statistics from the local tourism board, over 150,000 visitors have explored the island's pristine beaches, cultural sites, and natural wonders.

This surge in tourism has brought significant economic benefits to local communities, with many small businesses reporting increased revenue. The local government has been actively promoting sustainable tourism practices to ensure that this growth benefits both visitors and residents while preserving the island's natural beauty.

Key attractions drawing visitors include the famous Moyo Island, known for its luxury resorts and marine conservation efforts, as well as the traditional weaving villages that showcase Sumbawa's rich cultural heritage. The growing popularity of surfing destinations like Lakey Beach has also contributed significantly to this tourism boom.

Local authorities are now working on improving infrastructure to accommodate the increasing number of visitors while maintaining the island's authentic charm and environmental sustainability.`,
            featuredImage: 'https://picsum.photos/800/400?random=1',
            category: 'Pariwisata',
            tags: ['tourism', 'growth', 'sustainable', 'economy'],
            status: 'PUBLISHED',
            authorId: admin.id,
            publishedAt: new Date()
        },
        {
            title: 'New Marine Conservation Project Launched in Sumbawa',
            slug: 'new-marine-conservation-project-sumbawa',
            excerpt: 'A groundbreaking marine conservation initiative has been launched to protect Sumbawa\'s coral reefs and marine biodiversity.',
            content: `Sumbawa's rich marine ecosystem is getting a major boost with the launch of an ambitious conservation project aimed at protecting coral reefs and preserving marine biodiversity. The initiative, supported by international environmental organizations and local government, focuses on sustainable fishing practices and reef restoration.

The project covers several key areas including Moyo Island and the coastal waters around Sumbawa Besar. Marine biologists have identified over 200 species of fish and 50 types of coral in these waters, making it one of the most diverse marine ecosystems in Indonesia.

Local fishing communities are being trained in sustainable fishing methods, and artificial reefs are being installed to help restore damaged areas. The project also includes educational programs for local schools to raise awareness about marine conservation importance.

Early results are already showing positive signs, with increased fish populations and recovering coral coverage in protected areas. This initiative not only helps preserve marine biodiversity but also supports the local fishing industry and tourism sector that depend on healthy marine ecosystems.`,
            featuredImage: 'https://picsum.photos/800/400?random=2',
            category: 'Ekonomi',
            tags: ['marine', 'conservation', 'environment', 'sustainability'],
            status: 'PUBLISHED',
            authorId: editor.id,
            publishedAt: new Date()
        },
        {
            title: 'Traditional Handicrafts Market Boosts Local Economy',
            slug: 'traditional-handicrafts-market-local-economy',
            excerpt: 'Local artisans in Sumbawa are finding new markets for their traditional handicrafts, helping preserve cultural heritage while providing sustainable income.',
            content: `The vibrant tradition of handicraft making in Sumbawa is experiencing a renaissance as local artisans connect with broader markets through digital platforms and tourism. Traditional weaving, pottery, and woodcarving skills that have been passed down through generations are now becoming important sources of income for many families.

The local government has established a handicrafts center in Sumbawa Besar where artisans can showcase their work and connect with buyers. Regular markets and fairs are organized to promote these traditional crafts to tourists and international buyers.

This initiative not only provides economic opportunities but also plays a crucial role in preserving Sumbawa's cultural heritage. Young people are increasingly interested in learning these traditional skills, ensuring that these cultural practices continue to thrive.

Popular items include the famous Sumbawa woven textiles known for their intricate patterns and natural dyes, traditional pottery used in local ceremonies, and wood carvings depicting local myths and legends. The success of this program has inspired similar initiatives in neighboring regions.`,
            featuredImage: 'https://picsum.photos/800/400?random=3',
            category: 'Ekonomi',
            tags: ['handicrafts', 'culture', 'local-economy', 'tradition'],
            status: 'PUBLISHED',
            authorId: user.id,
            publishedAt: new Date()
        },
        {
            title: 'Annual Sumbawa Cultural Festival Announced',
            slug: 'annual-sumbawa-cultural-festival-announced',
            excerpt: 'The much-anticipated annual cultural festival will take place next month, featuring traditional music, dance, and culinary delights.',
            content: `Sumbawa's rich cultural heritage will be celebrated in style at this year's annual cultural festival, scheduled to take place in Sumbawa Besar next month. The festival, which attracts visitors from across Indonesia and beyond, showcases the best of Sumbawa's traditional arts, music, and cuisine.

This year's program includes traditional dance performances from various villages across the island, music concerts featuring local instruments, and cooking demonstrations of traditional Sumbawa dishes. Artisans will also be present to demonstrate their crafts and sell their work.

The festival plays an important role in preserving and promoting Sumbawa's cultural traditions, many of which have been passed down for generations. It provides a platform for younger generations to learn about their heritage and for visitors to experience the unique culture of the island.

Local tourism officials expect this year's festival to attract record numbers of visitors, building on the success of previous years. The event has become an important part of Sumbawa's cultural calendar and a highlight for both locals and tourists.`,
            featuredImage: 'https://picsum.photos/800/400?random=4',
            category: 'Komunitas',
            tags: ['festival', 'culture', 'tradition', 'community'],
            status: 'DRAFT',
            authorId: editor.id
        }
    ];
    for (const news of newsData) {
        await prisma.news.create({
            data: news
        });
    }
    console.log('📰 Created sample news articles');
    console.log('✅ Database seeding completed successfully!');
    console.log('\n📋 Created accounts:');
    console.log('👑 Admin: admin@sumbawago.com / Admin123!');
    console.log('✏️  Editor: editor@sumbawago.com / Editor123!');
    console.log('👤 User: user@sumbawago.com / User123!');
}
main()
    .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map