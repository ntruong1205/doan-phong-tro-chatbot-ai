// Synthetic listings for the local development server only.
const fs = require('node:fs')
const { randomBytes } = require('node:crypto')
const sharp = require('sharp')
const { parse } = require('dotenv')
const base = 'http://127.0.0.1:3000/api/v1'
const samples = [
  ['HCM-BT', 'Studio đón nắng, có bếp riêng', 'studio', 3200000, 25, 10.802, 106.711, 'wifi,ac,kitchen,parking'],
  ['HCM-TD', 'Phòng có gác và góc học tập', 'room', 2300000, 20, 10.847, 106.769, 'wifi,parking'],
  ['HCM-BT', 'Phòng ở ghép hai người', 'shared', 1700000, 22, 10.815, 106.699, 'wifi,washer,parking'],
  ['HCM-TD', 'Căn hộ mini có máy giặt', 'apartment', 4400000, 36, 10.833, 106.758, 'wifi,washer,ac,kitchen'],
  ['HN-CG', 'Studio gần khu đại học', 'studio', 3100000, 24, 21.035, 105.791, 'wifi,ac,parking'],
  ['HN-DD', 'Phòng khép kín có ban công', 'room', 2900000, 19, 21.012, 105.824, 'wifi,parking,ac'],
  ['HN-HBT', 'Phòng sáng gần trường', 'room', 2500000, 21, 21.004, 105.849, 'wifi,parking,ac'],
]
async function call(path, token, body) {
  const file = body instanceof FormData
  const r = await fetch(base + path, {
    method: body ? 'POST' : 'GET', redirect: 'error',
    headers: { ...(token && { Authorization: 'Bearer ' + token }), ...(!file && { 'Content-Type': 'application/json' }) },
    body: file ? body : JSON.stringify(body),
  })
  const data = await r.json()
  if (!r.ok) throw new Error(path + ' ' + r.status + ' ' + data.error?.code)
  return data
}

async function main() {
  const admin = parse(fs.readFileSync('.env.admin'))
  if (admin.ADMIN_EMAIL !== 'admin-demo@example.invalid') throw new Error('Requires the sample admin.')
  if (!fs.existsSync('.env.demo')) {
    fs.writeFileSync('.env.demo', ['student', 'landlord'].map(role =>
      role + '_email=' + role + '-demo@example.invalid\n' + role + '_password=' + randomBytes(28).toString('hex')
    ).join('\n'), { mode: 0o600, flag: 'wx' })
  }
  const demo = parse(fs.readFileSync('.env.demo'))
  const login = async (email, password) => (await call('/auth/login', null, { email, password })).accessToken
  const moderator = await login(admin.ADMIN_EMAIL, admin.ADMIN_PASSWORD)
  const sessions = {}
  for (const role of ['student','landlord']) {
    const email = demo[role + '_email'], password = demo[role + '_password']
    try { await call('/auth/register', null, { email, password, role }) }
    catch (err) { if (!err.message.includes('EMAIL_ALREADY_REGISTERED')) throw err }
    sessions[role] = await login(email, password)
  }
  const owner = sessions.landlord
  const areas = await call('/areas')
  const amenities = await call('/amenities')
  const own = await call('/listings/mine', owner)
  for (const [i, [code, label, roomType, monthlyRentVnd, sizeM2, latitude, longitude, features]] of samples.entries()) {
    const title = '[Mẫu] ' + label
    if (own.some(row => row.title === title)) continue
    const area = areas.find(a => a.code === code)
    const color = ['#377d90','#859957','#cd8052','#576aad','#9a6689','#ba8b43','#3c877d'][i]
    const plan = `<svg width="900" height="600" xmlns="http://www.w3.org/2000/svg">
      <rect width="900" height="600" fill="#eee7db"/>
      <g transform="${i%2 ? 'translate(900 0) scale(-1 1)' : ''}">
      <rect x="110" y="45" width="680" height="505" fill="#fcf8f2" stroke="#344451" stroke-width="15"/>
      <rect x="145" y="85" width="240" height="330" rx="10" fill="#e9e2d8"/>
      <rect x="154" y="96" width="104" height="65" rx="10" fill="white"/>
      <rect x="270" y="96" width="104" height="65" rx="10" fill="white"/>
      <rect x="145" y="176" width="240" height="239" rx="8" fill="${color}"/>
      <rect x="145" y="192" width="240" height="32" fill="#ffffff" opacity="0.35"/>
      <circle cx="520" cy="310" r="94" fill="${color}" opacity="0.18"/>
      <circle cx="520" cy="310" r="49" fill="#ba8b61"/>
      <rect x="494" y="56" width="280" height="95" fill="#d7ad7e"/>
      <rect x="562" y="69" width="101" height="63" rx="7" fill="#3d4955"/>
      <rect x="590" y="155" width="69" height="62" rx="20" fill="${color}"/>
      <rect x="630" y="367" width="150" height="174" fill="#c0d8df" stroke="#344451" stroke-width="9"/>
      <circle cx="700" cy="418" r="31" fill="#fff"/>
      <path d="M270 45h160 M320 550h140" stroke="#9ed7e4" stroke-width="18"/>
      </g><text x="450" y="507" text-anchor="middle" font-family="Arial" font-size="29" fill="#344451">DEMO · ${sizeM2} m²</text></svg>`
    const form = new FormData()
    const bytes = await sharp(Buffer.from(plan)).png().toBuffer()
    form.append('file', new Blob([bytes], { type: 'image/png' }), 'sample.png')
    const photo = await call('/media/upload', owner, form)
    const listing = await call('/listings', owner, {
      title, roomType, monthlyRentVnd, sizeM2, latitude, longitude, areaId: Number(area.id),
      description: 'Dữ liệu mẫu phục vụ đồ án. Sơ đồ và tọa độ chỉ để minh họa, không phải phòng cho thuê thực tế.',
      address: 'Khu mẫu ' + (i+1) + ', ' + area.name, contact: 'landlord-demo@example.invalid',
      amenityIds: amenities.filter(a => features.split(',').includes(a.code)).map(a => Number(a.id)),
      imageKeys: [photo.objectKey],
    })
    const version = (await call('/listings/moderation/pending', moderator)).find(v => v.id === listing.id && v.title === title)
    if (!version || version.version !== 1) throw new Error('Unexpected sample version')
    await call('/listings/moderation/' + version.versionId + '/approve', moderator, {})
    console.log('Sample', listing.id, area.name)
  }
}
main().catch(error => { console.error(error.message); process.exitCode = 1 })
