export type Painting = {
  id: string
  title: string
  artist: string
  imageUrl: string
  price: number
  currency: string
  category: string
  description: string
  available: boolean
  dimensions?: string
  year: number
}

// Illustrative sample catalogue only; these records are not real inventory.
export const paintings: Painting[] = [
  { id: 'quiet-tide', title: 'Quiet tide', artist: 'Mira Sen', imageUrl: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?auto=format&fit=crop&w=1000&q=85', price: 680, currency: 'USD', category: 'Abstract', description: 'A study in softened edges, layered color, and the hush just before the water turns.', available: true, dimensions: '24 × 30 in', year: 2025 },
  { id: 'after-the-rain', title: 'After the rain', artist: 'Arun Mehta', imageUrl: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=1000&q=85', price: 920, currency: 'USD', category: 'Landscape', description: 'A sample landscape with a warm, hazy palette and a quiet sense of place.', available: true, dimensions: '30 × 40 in', year: 2026 },
  { id: 'sunroom-no-4', title: 'Sunroom no. 4', artist: 'Leela Thomas', imageUrl: 'https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=1000&q=85', price: 540, currency: 'USD', category: 'Contemporary', description: 'Bright shapes and painterly marks arranged like late-afternoon light.', available: true, dimensions: '20 × 24 in', year: 2025 },
  { id: 'blue-hour', title: 'Blue hour, still', artist: 'N. Kapoor', imageUrl: 'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?auto=format&fit=crop&w=1000&q=85', price: 1150, currency: 'USD', category: 'Landscape', description: 'A sample scene in deep blue, where the last color of the day lingers.', available: true, dimensions: '36 × 48 in', year: 2026 },
  { id: 'soft-geometry', title: 'Soft geometry', artist: 'Isha Rao', imageUrl: 'https://images.unsplash.com/photo-1549490349-8643362247b5?auto=format&fit=crop&w=1000&q=85', price: 760, currency: 'USD', category: 'Abstract', description: 'Loose geometry and tactile brushwork made for an unhurried gaze.', available: true, dimensions: '24 × 24 in', year: 2024 },
  { id: 'the-gathering', title: 'The gathering', artist: 'Devika Bose', imageUrl: 'https://images.unsplash.com/photo-1577083288073-40892c0860a4?auto=format&fit=crop&w=1000&q=85', price: 890, currency: 'USD', category: 'Portrait', description: 'A sample portrait study centered on color, gesture, and connection.', available: true, dimensions: '28 × 36 in', year: 2025 },
  { id: 'small-morning', title: 'Small morning', artist: 'Mira Sen', imageUrl: 'https://images.unsplash.com/photo-1579783901586-d88db74b4fe4?auto=format&fit=crop&w=1000&q=85', price: 430, currency: 'USD', category: 'Traditional', description: 'A tender still-life study inspired by the first light on a familiar table.', available: true, dimensions: '18 × 24 in', year: 2024 },
  { id: 'open-field', title: 'Open field', artist: 'Arun Mehta', imageUrl: 'https://images.unsplash.com/photo-1578301978018-3005759f48f7?auto=format&fit=crop&w=1000&q=85', price: 0, currency: 'USD', category: 'Landscape', description: 'A sample work shown here as unavailable to demonstrate catalogue states.', available: false, dimensions: '30 × 40 in', year: 2023 },
]

export const collections = [
  { name: 'Abstract', note: 'Color, shape & feeling', image: paintings[0].imageUrl, color: 'lilac' },
  { name: 'Landscapes', note: 'A little room to wander', image: paintings[1].imageUrl, color: 'sage' },
  { name: 'Portraits', note: 'Stories in every gaze', image: paintings[5].imageUrl, color: 'peach' },
  { name: 'Contemporary', note: 'For the beautifully curious', image: paintings[2].imageUrl, color: 'butter' },
  { name: 'Traditional', note: 'Made slowly, kept close', image: paintings[6].imageUrl, color: 'sage' },
]
