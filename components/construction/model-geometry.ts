// Coordinates in metres. X follows the crane runway, Y crosses the three roof bays.
type Point = [number, number, number]
type XY = [number, number]
type Material = [string, string, string]
type Face = {
  points: Point[]
  fill?: string
  stroke?: string
  width: number
  depth: number
}

export const viewport = { width: 880, height: 534 }
const pitch = 5.4
const span = 4.8
const length = 5 * pitch
const width = 3 * span
const eave = 5.8
const ridge = 7.5
const beam: Material = ['#536b7e', '#0b1f33', '#30495f']
const concrete: Material = ['#d1d6d5', '#8e999e', '#aeb8ba']
const precast: Material = ['#e3e6e4', '#a1aeb3', '#bac3c5']
const orange: Material = ['#f0a077', '#99421f', '#c45c26']
const duct: Material = ['#9ac7c0', '#397e7b', '#65a09a']
const zinc: Material = ['#e2e9eb', '#91a6b0', '#b7c6cb']

export function project([x, y, z]: Point): XY {
  return [322 + (x - y) * 15.7, 174 + (x + y) * 6.85 - z * 16.2]
}

export const nodes = [
  { name: 'Фундамент', point: [3.4, width, 0.24], offset: [-46, 20] },
  { name: 'Стальная ферма', point: [10.8, width, 6.7], offset: [-23, -45] },
  { name: 'Инженерная магистраль', point: [19.1, 11.9, 4.4], offset: [21, 45] },
  { name: 'Световой фонарь', point: [21.5, 4.8, 7.3], offset: [44, -42] },
].map(({ name, point, offset }) => {
  const [x, y] = project(point as Point)
  return { name, x, y, left: x + offset[0], top: y + offset[1] }
})

function phase(progress: number, start: number, end: number) {
  const value = Math.max(0, Math.min(1, (progress - start) / (end - start)))
  return value * value * (3 - 2 * value)
}

// Faces share the same orthographic depth order as the physical model.
class Drawing {
  private faces: Face[] = []
  constructor(private readonly ctx: CanvasRenderingContext2D) {}

  face(
    points: Point[],
    fill?: string,
    stroke?: string,
    lineWidth = 0.6,
    bias = 0,
  ) {
    const depth =
      points.reduce((sum, [x, y, z]) => sum + x + y + 0.85 * z, 0) /
      points.length
    this.faces.push({
      points,
      fill,
      stroke,
      width: lineWidth,
      depth: depth + bias,
    })
  }

  rod(a: Point, b: Point, color: string, thickness = 1, bias = 0) {
    this.face([a, b], undefined, color, thickness, bias)
  }

  box(
    x: number,
    y: number,
    z: number,
    dx: number,
    dy: number,
    dz: number,
    material: Material,
  ) {
    if (Math.min(dx, dy, dz) < 0.01) return
    const X = x + dx,
      Y = y + dy,
      Z = z + dz
    this.face(
      [
        [x, y, Z],
        [X, y, Z],
        [X, Y, Z],
        [x, Y, Z],
      ],
      material[0],
    )
    this.face(
      [
        [X, y, z],
        [X, Y, z],
        [X, Y, Z],
        [X, y, Z],
      ],
      material[1],
    )
    this.face(
      [
        [x, Y, z],
        [X, Y, z],
        [X, Y, Z],
        [x, Y, Z],
      ],
      material[2],
    )
  }

  flush() {
    const ctx = this.ctx
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    for (const { points, fill, stroke, width: weight } of this.faces.sort(
      (a, b) => a.depth - b.depth,
    )) {
      ctx.beginPath()
      points.forEach((point, i) => {
        const [x, y] = project(point)
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      })
      if (fill) {
        ctx.closePath()
        ctx.fillStyle = fill
        ctx.fill()
      }
      if (stroke) {
        ctx.strokeStyle = stroke
        ctx.lineWidth = weight
        ctx.stroke()
      }
    }
    this.faces = []
  }
}

function terrain(d: Drawing, ctx: CanvasRenderingContext2D, progress: number) {
  ctx.save()
  ctx.shadowColor = 'rgba(11,31,51,.16)'
  ctx.shadowBlur = 17
  ctx.shadowOffsetY = 9
  d.face(
    [
      [-1.9, -1.3, -0.92],
      [28.8, -1.3, -0.92],
      [28.8, 16.1, -0.92],
      [-1.9, 16.1, -0.92],
    ],
    '#bcc1be',
  )
  d.flush()
  ctx.restore()
  d.box(-1.9, -1.3, -0.96, 30.7, 17.4, 0.86, ['#d9d5c8', '#899393', '#a5aaa4'])
  d.flush()
  // Exposed strata in the cut edge, with deliberately irregular lengths.
  for (let i = 0; i < 76; i++) {
    const x = -1.75 + i * 0.39
    const z = -0.3 - ((i * 13) % 11) * 0.045
    d.rod(
      [x, 16.1, z],
      [x + 0.1 + (i % 4) * 0.055, 16.1, z - 0.035],
      '#69797b',
      0.66,
    )
  }
  d.box(-1.9, -1.3, -0.13, 30.7, 17.4, 0.16, ['#e3dfd1', '#a4a69c', '#c5c6b9'])
  d.flush()
  // Open foundation trenches and the surveyed post centres remain legible in stage zero.
  for (let row = 0; row <= 3; row++) {
    const y = row * span
    d.face(
      [
        [-0.7, y - 0.5, 0.04],
        [length + 0.7, y - 0.5, 0.04],
        [length + 0.7, y + 0.52, 0.04],
        [-0.7, y + 0.52, 0.04],
      ],
      '#adafa4',
    )
    d.face(
      [
        [-0.7, y - 0.36, 0.05],
        [length + 0.7, y - 0.36, 0.05],
        [length + 0.7, y + 0.3, 0.05],
        [-0.7, y + 0.3, 0.05],
      ],
      '#c4c5b7',
    )
  }
  for (let i = 0; i <= 5; i++) {
    const x = i * pitch
    d.rod([x, -1.1, 0.08], [x, 15.85, 0.08], '#a5afa8', 0.7)
    for (let j = 0; j <= 3; j++) {
      const y = j * span
      d.box(x - 0.62, y - 0.62, 0.06, 1.24, 1.24, 0.22, concrete)
      d.box(x - 0.34, y - 0.34, 0.28, 0.68, 0.68, 0.21, precast)
      for (const shift of [-0.15, 0.15]) {
        d.rod(
          [x + shift, y - 0.12, 0.48],
          [x + shift, y - 0.12, 0.79],
          '#405565',
          1.1,
        )
        d.rod(
          [x + shift, y + 0.12, 0.48],
          [x + shift, y + 0.12, 0.79],
          '#405565',
          1.1,
        )
      }
    }
  }
  d.flush()
  // Ground-bearing slab is placed in strips over the trenches.
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 3; j++) {
      const x = i * pitch,
        y = j * span
      const cast = phase(
        progress,
        0.025 + i * 0.027 + j * 0.014,
        0.34 + i * 0.027 + j * 0.014,
      )
      if (cast > 0) {
        d.box(
          x + 0.045,
          y + 0.045,
          0.07,
          (pitch - 0.09) * cast,
          span - 0.09,
          0.17,
          precast,
        )
        d.rod(
          [x + 0.12, y + 0.12, 0.25],
          [x + (pitch - 0.18) * cast, y + 0.12, 0.25],
          '#eef0ed',
          0.65,
        )
      }
    }
  d.flush()
}

function guides(d: Drawing, ctx: CanvasRenderingContext2D, p: number) {
  const ghost = (1 - phase(p, 0.09, 0.99)) * 0.48
  if (ghost > 0) {
    ctx.save()
    ctx.globalAlpha = ghost
    ctx.setLineDash([3, 4])
    for (const i of [0, 2, 5])
      for (let j = 0; j <= 3; j++) {
        const x = i * pitch,
          y = j * span
        d.rod([x, y, 0.6], [x, y, eave], '#345b70', 0.85)
        if (j < 3) {
          d.rod([x, y, eave], [x, y + span, ridge], '#345b70', 0.85)
          d.rod([x, y + span, ridge], [x, y + span, eave], '#345b70', 0.85)
        }
      }
    for (let j = 0; j <= 3; j++) {
      d.rod([0, j * span, eave], [length, j * span, eave], '#345b70', 0.85)
      if (j)
        d.rod([0, j * span, ridge], [length, j * span, ridge], '#345b70', 0.85)
    }
    d.flush()
    ctx.restore()
  }
  ctx.save()
  ctx.font = '500 10px "IBM Plex Sans", sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (let i = 0; i <= 5; i++) {
    const x = i * pitch
    const a = project([x, 16.4, -0.25]),
      b = project([x, 17.5, -0.25])
    ctx.beginPath()
    ctx.moveTo(...a)
    ctx.lineTo(...b)
    ctx.strokeStyle = '#72858e'
    ctx.lineWidth = 0.75
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(b[0] - 4, b[1] + 2, 7.1, 0, Math.PI * 2)
    ctx.fillStyle = '#f6f3ec'
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = '#354e60'
    ctx.fillText(String(i + 1), b[0] - 4, b[1] + 2.5)
  }
  ctx.restore()
}

function structure(d: Drawing, p: number) {
  for (let i = 0; i <= 5; i++) {
    const x = i * pitch
    for (let j = 0; j <= 3; j++) {
      const y = j * span
      const post = phase(
        p,
        0.09 + i * 0.046 + j * 0.022,
        0.45 + i * 0.046 + j * 0.022,
      )
      if (post > 0) {
        const h = (eave - 0.38) * post
        d.box(x - 0.22, y - 0.21, 0.28, 0.44, 0.42, 0.12, beam)
        d.box(x - 0.11, y - 0.13, 0.39, 0.22, 0.26, h, beam)
        d.rod(
          [x + 0.11, y + 0.13, 0.39],
          [x + 0.11, y + 0.13, 0.39 + h],
          '#79909e',
          0.72,
        )
      }
      const girder = phase(
        p,
        0.41 + i * 0.046 + j * 0.023,
        0.71 + i * 0.046 + j * 0.023,
      )
      if (!girder) continue
      if (i < 5)
        d.box(x, y - 0.106, eave - 0.23, pitch * girder, 0.212, 0.24, beam)
      if (j === 3) continue
      const upper = phase(
        p,
        0.44 + i * 0.046 + j * 0.024,
        0.71 + i * 0.046 + j * 0.023,
      )
      const chord = (t: number): Point => [
        x,
        y + t * span,
        eave + (ridge - eave) * t * upper,
      ]
      d.rod(
        [x, y, eave - 0.18],
        [x, y + span * girder, eave - 0.18],
        '#172f44',
        2.8,
      )
      d.rod(chord(0), chord(girder), '#28465d', 3.1)
      const divisions = 5
      for (let s = 1; s <= divisions; s++) {
        const end = s / divisions
        if (girder < end) continue
        const start = (s - 1) / divisions
        d.rod([x, y + end * span, eave - 0.18], chord(end), '#3c586b', 1.6)
        d.rod(chord(start), [x, y + end * span, eave - 0.18], '#4d6c7a', 1.5)
      }
      if (i < 5)
        d.box(x, y + span - 0.09, ridge - 0.1, pitch * girder, 0.18, 0.19, beam)
    }
  }
  // Braced end bay and the runway rails along the shop.
  for (const i of [0, 4]) {
    const value = phase(p, 0.55 + i * 0.035, 0.9 + i * 0.02)
    if (value > 0) {
      for (const y of [0, width]) {
        d.rod(
          [pitch * i, y, 0.4],
          [pitch * (i + value), y, 0.4 + 5.13 * value],
          '#617989',
          1.5,
        )
        d.rod(
          [pitch * i, y, 5.53],
          [pitch * (i + value), y, 5.53 - 5.13 * value],
          '#708a9a',
          1.5,
        )
      }
    }
  }
}

function crane(d: Drawing, p: number) {
  const lift = 1 - phase(p, 2.05, 2.68)
  if (lift <= 0) return
  const x = 7.2,
    y = -2.3,
    mast = 0.52
  d.box(x - 0.68, y - 0.68, -0.1, 1.36, 1.36, 0.32, concrete)
  const top = 0.23 + 9.9 * lift
  for (const xx of [x - mast / 2, x + mast / 2])
    for (const yy of [y - mast / 2, y + mast / 2]) {
      d.rod([xx, yy, 0.22], [xx, yy, top], '#a04d26', 1.65)
    }
  for (let z = 0.22; z + 0.6 < top; z += 0.7) {
    d.rod(
      [x - mast / 2, y + mast / 2, z],
      [x + mast / 2, y + mast / 2, z + 0.66],
      '#cc7145',
      1.1,
    )
    d.rod(
      [x + mast / 2, y - mast / 2, z],
      [x + mast / 2, y + mast / 2, z + 0.66],
      '#b4663e',
      1.1,
    )
    d.rod(
      [x - mast / 2, y + mast / 2, z],
      [x + mast / 2, y + mast / 2, z],
      '#974e2b',
      0.85,
    )
  }
  const left = x - 3.3 * lift,
    right = x + 13.5 * lift
  d.rod([left, y, top], [right, y, top], '#9f502e', 2.8)
  d.rod([left, y, top + 0.41], [right, y, top + 0.41], '#d38658', 2.15)
  for (let xx = left; xx + 0.5 < right; xx += 0.62) {
    d.rod([xx, y, top], [xx + 0.34, y, top + 0.41], '#ca7343', 1.1)
    d.rod([xx + 0.34, y, top + 0.41], [xx + 0.62, y, top], '#b76438', 1.1)
  }
  d.rod([x, y, top], [x, y, top + 1.2 * lift], '#a65b37', 1.9)
  d.rod(
    [x, y, top + 1.2 * lift],
    [right - 2 * lift, y, top + 0.42],
    '#82939a',
    0.9,
  )
  d.rod([x, y, top + 1.2 * lift], [left, y, top + 0.42], '#82939a', 0.9)
  d.box(left, y - 0.22, top + 0.02, 1.1 * lift, 0.48, 0.69 * lift, concrete)
  d.box(x + 0.2, y + 0.2, top - 0.42, 0.62 * lift, 0.47, 0.65 * lift, [
    '#e6d7c6',
    '#2f5061',
    '#ca8862',
  ])
  const hook = x + 8.5 * lift
  d.rod([hook, y, top], [hook, y, top - 3 * lift], '#526775', 0.9)
  d.rod(
    [hook, y, top - 3 * lift],
    [hook + 0.13, y, top - 3.19 * lift],
    '#9c4e2d',
    2.8,
  )
}

function services(d: Drawing, p: number) {
  for (let i = 0; i < 5; i++) {
    const x = i * pitch
    const build = phase(p, 1.02 + i * 0.075, 1.49 + i * 0.075)
    if (!build) continue
    const end = x + pitch * build
    // Suspended ventilation trunk with transverse joints and take-offs.
    d.box(x, 11.6, 4.3, pitch * build, 0.68, 0.55, duct)
    for (let f = 0.12; f < pitch * build; f += 1.28) {
      d.rod([x + f, 11.6, 4.86], [x + f, 12.28, 4.86], '#307b7c', 1)
      d.rod([x + f, 12.28, 4.86], [x + f, 12.28, 4.3], '#4b8d8c', 0.9)
    }
    if (build > 0.7) {
      d.box(x + 2.25, 12.27, 4.31, 0.4, 1.05, 0.37, duct)
      d.box(x + 2.22, 13.23, 4.18, 0.47, 0.27, 0.4, duct)
      d.rod([x + 1.1, 11.82, 4.84], [x + 1.1, 11.82, 5.65], '#6a818b', 0.8)
    }
    for (const y of [2.65, 2.98]) {
      d.rod([x, y, 3.67], [end, y, 3.67], '#0c6e6a', 3.5)
      d.rod([x, y, 3.72], [end, y, 3.72], '#9ed5ce', 0.94, 0.03)
    }
    for (const y of [4.95, 13.55])
      d.box(x, y, 4.02, pitch * build, 0.17, 0.21, beam)
    // Painted pedestrian lanes stay on the floor beneath the overhead services.
    for (const y of [8.52, 9.02]) {
      d.rod([x + 0.04, y, 0.26], [end, y, 0.26], '#c19a54', 1.25, -0.07)
    }
    if (i >= 2 && build > 0.7) {
      // Small equipment skids show the scale of the main production floor.
      d.box(x + 1.15, 7, 0.26, 2.05, 1.22, 0.17, beam)
      d.box(x + 1.32, 7.12, 0.43, 1.77, 1, 0.73, [
        '#85a9ae',
        '#426572',
        '#638894',
      ])
      d.box(x + 1.61, 7.32, 1.17, 0.42, 0.5, 0.16, zinc)
    }
  }
  const bridge = phase(p, 1.23, 1.72)
  if (bridge) {
    for (const x of [15.02, 15.77]) {
      d.box(x, 4.86, 4.27, 0.24, 8.95 * bridge, 0.28, orange)
      d.rod([x, 4.86, 4.98], [x, 4.86 + 8.95 * bridge, 4.98], '#c45c26', 2.5)
      for (let y = 4.86; y + 0.6 < 4.86 + 8.95 * bridge; y += 0.72) {
        d.rod([x, y, 4.55], [x, y + 0.37, 4.98], '#b85a2d', 1.65)
        d.rod([x, y + 0.37, 4.98], [x, y + 0.71, 4.55], '#b85a2d', 1.65)
      }
    }
    d.box(14.95, 9.78, 4.58, 1.03, 0.77, 0.55, orange)
    d.rod([15.49, 10.2, 4.58], [15.49, 10.2, 2.32], '#4f6471', 1.1)
    d.rod([15.49, 10.2, 2.32], [15.64, 10.2, 2.12], '#d86d39', 3.1)
  }
  // Raised maintenance gallery and its guard rails.
  const gallery = phase(p, 1.34, 1.92)
  if (gallery) {
    for (let i = 0; i < 2; i++) {
      const x = i * pitch
      d.box(x, 0.18, 2.08, pitch * gallery, 2.07, 0.17, precast)
      d.box(x + 2.4, 1.95, 0.27, 0.14, 0.14, 1.82, beam)
      for (const z of [2.61, 3.02])
        d.rod([x, 2.24, z], [x + pitch * gallery, 2.24, z], '#ac683c', 1.3)
      for (let xx = x; xx < x + pitch * gallery; xx += 1.33)
        d.rod([xx, 2.24, 2.24], [xx, 2.24, 3.04], '#bc794b', 1)
    }
    // Stair stringers, open treads and the handrail close the maintenance route.
    for (let k = 0; k < 12; k++) {
      const x = 2 * pitch + k * 0.24,
        z = 2.14 - k * 0.155
      d.box(x, 0.9, z, 0.24, 1.06, 0.1, beam)
      if (k % 3 === 0)
        d.rod([x + 0.12, 1.94, z], [x + 0.12, 1.94, z + 0.86], '#b97143', 1.15)
    }
    for (const y of [0.9, 1.95]) {
      d.rod([2 * pitch, y, 2.13], [2 * pitch + 2.88, y, 0.31], '#3b5566', 2)
      d.rod([2 * pitch, y, 3.02], [2 * pitch + 2.88, y, 1.12], '#c7804a', 1.65)
    }
    // Fabrication benches and cabinets in the sectional bay.
    for (const x of [7.55, 10.15, 20.25]) {
      d.box(x, 12.85, 0.25, 1.75, 0.74, 0.14, beam)
      d.box(x + 0.07, 12.89, 0.39, 1.58, 0.64, 0.67, [
        '#bac9cd',
        '#6d8390',
        '#9dafb7',
      ])
      d.box(x - 0.03, 12.83, 1.07, 1.78, 0.76, 0.13, [
        '#cbb797',
        '#a58e70',
        '#b6a184',
      ])
      d.rod(
        [x + 0.84, 13.54, 0.44],
        [x + 0.84, 13.54, 1.02],
        '#617b89',
        0.8,
        0.16,
      )
    }
  }
}

function envelope(d: Drawing, p: number) {
  for (let i = 0; i < 5; i++) {
    const x = i * pitch
    for (let j = 0; j < 3; j++) {
      const y = j * span
      const done = phase(
        p,
        2.01 + i * 0.071 + j * 0.041,
        2.43 + i * 0.07 + j * 0.041,
      )
      if (!done) continue
      // The two closest roof bays are sectioned to expose ducts and crane rails.
      const cut = (j === 2 && i >= 1) || (j === 1 && i === 4)
      if (!cut) {
        const X = x + pitch * done
        const from = y + 0.05,
          to = y + span - 0.02
        d.face(
          [
            [x, from, eave + 0.1],
            [X, from, eave + 0.1],
            [X, to, ridge + 0.1],
            [x, to, ridge + 0.1],
          ],
          j % 2 ? '#dce3e6' : '#e7ebeb',
          '#8194a2',
          0.65,
          0.14,
        )
        for (let xx = x + 0.2; xx < X; xx += 0.45)
          d.rod(
            [xx, from, eave + 0.14],
            [xx, to, ridge + 0.14],
            '#9baab5',
            0.7,
            0.2,
          )
        // Glazed clerestories sit vertically under the steep edge of each monitor.
        for (let k = 0; k < 5; k++) {
          const start = x + (k * pitch) / 5,
            end = Math.min(X, start + pitch / 5)
          if (end <= start) continue
          d.face(
            [
              [start, to, eave + 0.13],
              [end, to, eave + 0.13],
              [end, to, ridge - 0.07],
              [start, to, ridge - 0.07],
            ],
            '#8eaeba',
            '#314f64',
            0.9,
            0.22,
          )
          d.rod(
            [start, to, eave + 0.22],
            [end, to, eave + 0.22],
            '#ccdde0',
            1.1,
            0.24,
          )
        }
      }
      if (i === 4) {
        // The glazed transverse gable, with a deep service door and spandrels.
        const height = eave * done
        for (let k = 0; k < 4; k++) {
          const a = y + (k * span) / 4,
            b = a + span / 4
          d.face(
            [
              [length + 0.055, a, 0.28],
              [length + 0.055, b, 0.28],
              [length + 0.055, b, height],
              [length + 0.055, a, height],
            ],
            k % 2 ? 'rgba(125,160,175,.78)' : 'rgba(160,186,197,.78)',
            '#3c5a70',
            1,
            0.17,
          )
          if (height > 1.28)
            d.rod(
              [length + 0.06, a, 1.28],
              [length + 0.06, b, 1.28],
              '#34586c',
              1.15,
              0.27,
            )
          if (height > 3.9)
            d.rod(
              [length + 0.06, a, 3.9],
              [length + 0.06, b, 3.9],
              '#34586c',
              1.1,
              0.27,
            )
        }
        if (j === 0 && done > 0.85)
          d.box(length + 0.06, y + 1.22, 0.26, 0.11, 2.1, 3.32, [
            '#9dafb6',
            '#455e6f',
            '#748e99',
          ])
      }
    }
    const wall = phase(p, 2.2 + i * 0.07, 2.62 + i * 0.07)
    if (!wall) continue
    for (const y of [0, width]) {
      if (y === width && i > 0 && i < 4) continue
      const X = x + pitch * wall
      d.box(x, y - 0.03, 0.26, pitch * wall, 0.11, 1.35, precast)
      for (let k = 0; k < 6; k++) {
        const a = x + (k * pitch) / 6,
          b = Math.min(X, a + pitch / 6)
        if (b <= a) continue
        d.face(
          [
            [a, y + 0.09, 1.61],
            [b, y + 0.09, 1.61],
            [b, y + 0.09, 4.43],
            [a, y + 0.09, 4.43],
          ],
          '#b5cdd3',
          '#46667a',
          0.85,
          0.18,
        )
        d.rod([a, y + 0.09, 3.02], [b, y + 0.09, 3.02], '#46667a', 0.95, 0.25)
      }
      d.box(x, y - 0.03, 4.44, pitch * wall, 0.12, 1.22, zinc)
      for (let xx = x + 0.15; xx < X; xx += 0.4)
        d.rod([xx, y + 0.1, 4.44], [xx, y + 0.1, 5.64], '#8da1ad', 0.67, 0.21)
    }
  }
}

export function drawConstruction(
  ctx: CanvasRenderingContext2D,
  progress: number,
) {
  const p = Math.max(0, Math.min(3, progress))
  const d = new Drawing(ctx)
  ctx.clearRect(0, 0, viewport.width, viewport.height)
  terrain(d, ctx, p)
  // Cast shadows are projected onto the slab before drawing the superstructure.
  for (let i = 0; i <= 5; i++)
    for (let j = 0; j <= 3; j++) {
      const x = i * pitch,
        y = j * span
      const built = phase(
        p,
        0.09 + i * 0.046 + j * 0.022,
        0.45 + i * 0.046 + j * 0.022,
      )
      if (!built) continue
      d.face(
        [
          [x - 0.12, y - 0.1, 0.27],
          [x + 0.13, y + 0.1, 0.27],
          [x + 1.25 * built + 0.13, y + 0.81 * built + 0.1, 0.27],
          [x + 1.25 * built - 0.13, y + 0.81 * built - 0.1, 0.27],
        ],
        'rgba(11,31,51,.14)',
      )
    }
  d.flush()
  guides(d, ctx, p)
  crane(d, p)
  structure(d, p)
  services(d, p)
  envelope(d, p)
  d.flush()
}
