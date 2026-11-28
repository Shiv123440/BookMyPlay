import bcrypt from 'bcryptjs';

export function runSeedIfNeeded(database: any) {
  const userCount = database.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
  if (userCount.count > 0) {
    return; // Already seeded
  }

  const hashedPassword = bcrypt.hashSync('Password123!', 10);
  const now = new Date().toISOString();

  // Create standard test accounts
  const ownerId = 'owner-vikram-001';
  const playerId = 'player-rahul-001';
  const coachId = 'coach-rajesh-001';

  const insertUser = database.prepare(`
    INSERT INTO users (id, phone, password_hash, role, full_name, primary_sport, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  insertUser.run(ownerId, '9876500001', hashedPassword, 'OWNER', 'Vikram Singh', null, now);
  insertUser.run(playerId, '9876500002', hashedPassword, 'PLAYER', 'Rahul Sharma', null, now);
  insertUser.run(coachId, '9876500003', hashedPassword, 'COACH', 'Coach Rajesh Nair', 'Badminton', now);

  // Insert sample turfs
  const insertTurf = database.prepare(`
    INSERT INTO turfs (id, owner_id, name, description, address, city, sports, hourly_rate_inr, opening_time, closing_time, slot_duration_minutes, amenities, turf_size, is_active, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertImage = database.prepare(`
    INSERT INTO turf_images (id, turf_id, image_url, is_cover, display_order, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  // Turf 1: Skyline Sports Arena
  const turf1Id = 'turf-skyline-001';
  insertTurf.run(
    turf1Id,
    ownerId,
    'Skyline Sports Arena (Demo)',
    'Tournament-grade artificial turf with professional LED floodlights, lush boundary netting, clean changing rooms, and spectator seating.',
    'Plot 14, Near Energy Park, VIP Road',
    'Raipur',
    JSON.stringify(['Football', 'Cricket']),
    900,
    '06:00',
    '23:00',
    60,
    JSON.stringify(['Floodlights', 'Changing Room', 'Parking', 'Drinking Water', 'Washroom']),
    '7-a-side / Box Cricket',
    1,
    now,
    now
  );
  insertImage.run('img-skyline-1', turf1Id, 'https://images.unsplash.com/photo-1529900748604-07564a03e7a6?auto=format&fit=crop&w=800&q=80', 1, 0, now);
  insertImage.run('img-skyline-2', turf1Id, 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=800&q=80', 0, 1, now);

  // Turf 2: Smash Point Badminton Club
  const turf2Id = 'turf-smash-002';
  insertTurf.run(
    turf2Id,
    ownerId,
    'Smash Point Badminton Club (Demo)',
    '3 indoor synthetic wooden courts with anti-glare high-bay lighting and certified BWF standard shock absorption.',
    'Shankar Nagar Main Road, Near Canal Linking Road',
    'Raipur',
    JSON.stringify(['Badminton']),
    450,
    '06:00',
    '22:00',
    60,
    JSON.stringify(['Wooden Courts', 'Air Cooled', 'Shower', 'Locker Room', 'Parking']),
    '3 BWF Courts',
    1,
    now,
    now
  );
  insertImage.run('img-smash-1', turf2Id, 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=800&q=80', 1, 0, now);

  // Turf 3: PowerPlay Box Cricket Arena
  const turf3Id = 'turf-powerplay-003';
  insertTurf.run(
    turf3Id,
    ownerId,
    'PowerPlay Box Cricket Arena (Demo)',
    'High-tension box cricket cage with non-directional turf and bowling machine facility. Available for midnight slots.',
    'Opposite City Center Mall, Pandri',
    'Raipur',
    JSON.stringify(['Cricket']),
    700,
    '06:00',
    '23:00',
    60,
    JSON.stringify(['Bowling Machine', 'Floodlights', 'Live Scoring Screen', 'Cafeteria']),
    'Box Cricket Cage',
    1,
    now,
    now
  );
  insertImage.run('img-powerplay-1', turf3Id, 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=800&q=80', 1, 0, now);

  console.log('Seed executed successfully with 3 demo turfs and standard accounts.');
}
