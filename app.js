// They Point At You — hold your cursor still and the photo zooms so the
// finger points EXACTLY at your cursor.
//
// The rules: photos never rotate and never slide. The only motion is
// zooming in or out. That still allows exact aim, because zooming about
// the screen center moves the pointing hand along a line from the
// center — and for the right photo there is a zoom level where the
// finger's line passes precisely through the cursor.
//
// How it works:
//  1. Every photo is a real, freely-licensed photo from Pexels,
//     calibrated from its actual pixels: knuckle (kx, ky), fingertip
//     (tx, ty), and the finger's true angle beta (aspect-corrected —
//     ignoring aspect ratio skews angles by up to ~11°).
//  2. The pool is big and covers every direction, so for any cursor
//     spot some photo can aim at it with a natural-looking zoom.
//  3. For each photo we solve the exact zoom s that puts the cursor on
//     the finger's ray, then score it: zoom near 1 is best, fingertip
//     must not overshoot the cursor, hand and fingertip stay on screen.
//  4. The winner crossfades in with a gentle zoom settle. A blurred
//     copy of the photo fills the background.
//
// Cursor near the center gets a point-at-the-camera photo instead.

const PHOTOS = [
/*POOL_START*/
  {"src": "img/online-10029797.jpg", "beta": -25.57, "kx": 0.518, "ky": 0.312, "tx": 0.603, "ty": 0.251, "cx": 0.55, "cy": 0.35, "ar": 1.4995},
  {"src": "img/online-10029797-mirror.jpg", "beta": -154.43, "kx": 0.482, "ky": 0.312, "tx": 0.397, "ty": 0.251, "cx": 0.45, "cy": 0.35, "ar": 1.4995},
  {"src": "img/online-12357440.jpg", "beta": -113.8, "kx": 0.166, "ky": 0.248, "tx": 0.146, "ty": 0.18, "cx": 0.45, "cy": 0.45, "ar": 1.4995},
  {"src": "img/online-12357440-mirror.jpg", "beta": -66.2, "kx": 0.834, "ky": 0.248, "tx": 0.854, "ty": 0.18, "cx": 0.55, "cy": 0.45, "ar": 1.4995},
  {"src": "img/online-1981863.jpg", "beta": -179.69, "kx": 0.323, "ky": 0.458, "tx": 0.079, "ty": 0.456, "cx": 0.35, "cy": 0.5, "ar": 1.4995},
  {"src": "img/online-1981863-mirror.jpg", "beta": -0.31, "kx": 0.677, "ky": 0.458, "tx": 0.921, "ty": 0.456, "cx": 0.65, "cy": 0.5, "ar": 1.4995},
  {"src": "img/online-7114325.jpg", "beta": -116.68, "kx": 0.385, "ky": 0.597, "tx": 0.324, "ty": 0.415, "cx": 0.55, "cy": 0.5, "ar": 1.4995},
  {"src": "img/online-7114325-mirror.jpg", "beta": -63.32, "kx": 0.615, "ky": 0.597, "tx": 0.676, "ty": 0.415, "cx": 0.45, "cy": 0.5, "ar": 1.4995},
  {"src": "img/online-9486678.jpg", "beta": -88.73, "kx": 0.768, "ky": 0.353, "tx": 0.771, "ty": 0.151, "cx": 0.62, "cy": 0.4, "ar": 1.4981},
  {"src": "img/online-9486678-mirror.jpg", "beta": -91.27, "kx": 0.232, "ky": 0.353, "tx": 0.229, "ty": 0.151, "cx": 0.38, "cy": 0.4, "ar": 1.4981},
  {"src": "img/online-36763599.jpg", "beta": -124.26, "kx": 0.261, "ky": 0.345, "tx": 0.22, "ty": 0.238, "cx": 0.68, "cy": 0.5, "ar": 1.7778},
  {"src": "img/online-36763599-mirror.jpg", "beta": -55.74, "kx": 0.739, "ky": 0.345, "tx": 0.78, "ty": 0.238, "cx": 0.32, "cy": 0.5, "ar": 1.7778},
  {"src": "img/online-9558251.jpg", "beta": -100.0, "kx": 0.342, "ky": 0.453, "tx": 0.334, "ty": 0.385, "cx": 0.62, "cy": 0.55, "ar": 1.4995},
  {"src": "img/online-9558251-mirror.jpg", "beta": -80.0, "kx": 0.658, "ky": 0.453, "tx": 0.666, "ty": 0.385, "cx": 0.38, "cy": 0.55, "ar": 1.4995},
  {"src": "img/online-8637949.jpg", "beta": -107.14, "kx": 0.437, "ky": 0.545, "tx": 0.401, "ty": 0.37, "cx": 0.65, "cy": 0.55, "ar": 1.4995},
  {"src": "img/online-8637949-mirror.jpg", "beta": -72.86, "kx": 0.563, "ky": 0.545, "tx": 0.599, "ty": 0.37, "cx": 0.35, "cy": 0.55, "ar": 1.4995},
  {"src": "img/online-12263313.jpg", "beta": -158.42, "kx": 0.284, "ky": 0.265, "tx": 0.225, "ty": 0.23, "cx": 0.66, "cy": 0.55, "ar": 1.4995},
  {"src": "img/online-12263313-mirror.jpg", "beta": -21.58, "kx": 0.716, "ky": 0.265, "tx": 0.775, "ty": 0.23, "cx": 0.34, "cy": 0.55, "ar": 1.4995},
  {"src": "img/online-7243781.jpg", "beta": -37.08, "kx": 0.769, "ky": 0.215, "tx": 0.793, "ty": 0.188, "cx": 0.55, "cy": 0.45, "ar": 1.4995},
  {"src": "img/online-7243781-mirror.jpg", "beta": -142.92, "kx": 0.231, "ky": 0.215, "tx": 0.207, "ty": 0.188, "cx": 0.45, "cy": 0.45, "ar": 1.4995},
  {"src": "img/online-3851255.jpg", "beta": 9.32, "kx": 0.893, "ky": 0.444, "tx": 0.958, "ty": 0.46, "cx": 0.5, "cy": 0.5, "ar": 1.4995},
  {"src": "img/online-3851255-mirror.jpg", "beta": 170.68, "kx": 0.107, "ky": 0.444, "tx": 0.042, "ty": 0.46, "cx": 0.5, "cy": 0.5, "ar": 1.4995},
  {"src": "img/online-6249950.jpg", "beta": 6.49, "kx": 0.583, "ky": 0.596, "tx": 0.671, "ty": 0.611, "cx": 0.45, "cy": 0.5, "ar": 1.4981},
  {"src": "img/online-6249950-mirror.jpg", "beta": 173.51, "kx": 0.417, "ky": 0.596, "tx": 0.329, "ty": 0.611, "cx": 0.55, "cy": 0.5, "ar": 1.4981},
  {"src": "img/online-5905480.jpg", "beta": 86.23, "kx": 0.224, "ky": 0.414, "tx": 0.228, "ty": 0.505, "cx": 0.55, "cy": 0.45, "ar": 1.4995},
  {"src": "img/online-5905480-mirror.jpg", "beta": 93.77, "kx": 0.776, "ky": 0.414, "tx": 0.772, "ty": 0.505, "cx": 0.45, "cy": 0.45, "ar": 1.4995},
  {"src": "img/online-7640418.jpg", "beta": 117.69, "kx": 0.598, "ky": 0.204, "tx": 0.57, "ty": 0.284, "cx": 0.45, "cy": 0.45, "ar": 1.4995},
  {"src": "img/online-7640418-mirror.jpg", "beta": 62.31, "kx": 0.402, "ky": 0.204, "tx": 0.43, "ty": 0.284, "cx": 0.55, "cy": 0.45, "ar": 1.4995},
  {"src": "img/online-8342411.jpg", "beta": 122.29, "kx": 0.568, "ky": 0.758, "tx": 0.541, "ty": 0.822, "cx": 0.5, "cy": 0.45, "ar": 1.4981},
  {"src": "img/online-8342411-mirror.jpg", "beta": 57.71, "kx": 0.432, "ky": 0.758, "tx": 0.459, "ty": 0.822, "cx": 0.5, "cy": 0.45, "ar": 1.4981},
  {"src": "img/online-7692513.jpg", "beta": 144.95, "kx": 0.616, "ky": 0.693, "tx": 0.595, "ty": 0.715, "cx": 0.55, "cy": 0.45, "ar": 1.4995},
  {"src": "img/online-7692513-mirror.jpg", "beta": 35.05, "kx": 0.384, "ky": 0.693, "tx": 0.405, "ty": 0.715, "cx": 0.45, "cy": 0.45, "ar": 1.4995},
  {"src": "img/online-8761347.jpg", "beta": -0.87, "kx": 0.65, "ky": 0.33, "tx": 0.738, "ty": 0.328, "cx": 0.3, "cy": 0.45, "ar": 1.4981},
  {"src": "img/online-8761347-mirror.jpg", "beta": -179.13, "kx": 0.35, "ky": 0.33, "tx": 0.262, "ty": 0.328, "cx": 0.7, "cy": 0.45, "ar": 1.4981},
  {"src": "img/online-6285126.jpg", "beta": -145.84, "kx": 0.325, "ky": 0.372, "tx": 0.268, "ty": 0.314, "cx": 0.78, "cy": 0.45, "ar": 1.4995},
  {"src": "img/online-6285126-mirror.jpg", "beta": -34.16, "kx": 0.675, "ky": 0.372, "tx": 0.732, "ty": 0.314, "cx": 0.22, "cy": 0.45, "ar": 1.4995},
  {"src": "img/online-8353809.jpg", "beta": -120.11, "kx": 0.554, "ky": 0.523, "tx": 0.535, "ty": 0.475, "cx": 0.72, "cy": 0.55, "ar": 1.4981},
  {"src": "img/online-8353809-mirror.jpg", "beta": -59.89, "kx": 0.446, "ky": 0.523, "tx": 0.465, "ty": 0.475, "cx": 0.28, "cy": 0.55, "ar": 1.4981},
  {"src": "img/online-6285132.jpg", "beta": -150.61, "kx": 0.333, "ky": 0.328, "tx": 0.243, "ty": 0.252, "cx": 0.72, "cy": 0.45, "ar": 1.4995},
  {"src": "img/online-6285132-mirror.jpg", "beta": -29.39, "kx": 0.667, "ky": 0.328, "tx": 0.757, "ty": 0.252, "cx": 0.28, "cy": 0.45, "ar": 1.4995},
  {"src": "img/online-7989081.jpg", "beta": -147.14, "kx": 0.335, "ky": 0.175, "tx": 0.273, "ty": 0.115, "cx": 0.62, "cy": 0.55, "ar": 1.4981},
  {"src": "img/online-7989081-mirror.jpg", "beta": -32.86, "kx": 0.665, "ky": 0.175, "tx": 0.727, "ty": 0.115, "cx": 0.38, "cy": 0.55, "ar": 1.4981},
  {"src": "img/online-7654399.jpg", "beta": 176.59, "kx": 0.21, "ky": 0.528, "tx": 0.154, "ty": 0.533, "cx": 0.55, "cy": 0.5, "ar": 1.4981},
  {"src": "img/online-7654399-mirror.jpg", "beta": 3.41, "kx": 0.79, "ky": 0.528, "tx": 0.846, "ty": 0.533, "cx": 0.45, "cy": 0.5, "ar": 1.4981},
  {"src": "img/online-4881112.jpg", "beta": -134.23, "kx": 0.208, "ky": 0.264, "tx": 0.185, "ty": 0.228, "cx": 0.5, "cy": 0.55, "ar": 1.4995},
  {"src": "img/online-4881112-mirror.jpg", "beta": -45.77, "kx": 0.792, "ky": 0.264, "tx": 0.815, "ty": 0.228, "cx": 0.5, "cy": 0.55, "ar": 1.4995},
  {"src": "img/online-8068818.jpg", "beta": -153.85, "kx": 0.424, "ky": 0.495, "tx": 0.352, "ty": 0.442, "cx": 0.68, "cy": 0.45, "ar": 1.4995},
  {"src": "img/online-8068818-mirror.jpg", "beta": -26.15, "kx": 0.576, "ky": 0.495, "tx": 0.648, "ty": 0.442, "cx": 0.32, "cy": 0.45, "ar": 1.4995},
  {"src": "img/online-7794005.jpg", "beta": -169.96, "kx": 0.287, "ky": 0.324, "tx": 0.251, "ty": 0.315, "cx": 0.52, "cy": 0.5, "ar": 1.4995},
  {"src": "img/online-7794005-mirror.jpg", "beta": -10.04, "kx": 0.713, "ky": 0.324, "tx": 0.749, "ty": 0.315, "cx": 0.48, "cy": 0.5, "ar": 1.4995},
  {"src": "img/online-15835615.jpg", "beta": -65.54, "kx": 0.618, "ky": 0.567, "tx": 0.645, "ty": 0.478, "cx": 0.32, "cy": 0.5, "ar": 1.4995},
  {"src": "img/online-15835615-mirror.jpg", "beta": -114.46, "kx": 0.382, "ky": 0.567, "tx": 0.355, "ty": 0.478, "cx": 0.68, "cy": 0.5, "ar": 1.4995},
  {"src": "img/online-12955762.jpg", "beta": -153.66, "kx": 0.453, "ky": 0.383, "tx": 0.387, "ty": 0.334, "cx": 0.68, "cy": 0.6, "ar": 1.4995},
  {"src": "img/online-12955762-mirror.jpg", "beta": -26.34, "kx": 0.547, "ky": 0.383, "tx": 0.613, "ty": 0.334, "cx": 0.32, "cy": 0.6, "ar": 1.4995},
  {"src": "img/online-16367687.jpg", "beta": 176.18, "kx": 0.622, "ky": 0.518, "tx": 0.552, "ty": 0.525, "cx": 0.68, "cy": 0.5, "ar": 1.4995},
  {"src": "img/online-16367687-mirror.jpg", "beta": 3.82, "kx": 0.378, "ky": 0.518, "tx": 0.448, "ty": 0.525, "cx": 0.32, "cy": 0.5, "ar": 1.4995},
  {"src": "img/online-15835619.jpg", "beta": -74.94, "kx": 0.635, "ky": 0.602, "tx": 0.656, "ty": 0.485, "cx": 0.42, "cy": 0.5, "ar": 1.4995},
  {"src": "img/online-15835619-mirror.jpg", "beta": -105.06, "kx": 0.365, "ky": 0.602, "tx": 0.344, "ty": 0.485, "cx": 0.58, "cy": 0.5, "ar": 1.4995},
  {"src": "img/online-6324298.jpg", "beta": -39.92, "kx": 0.665, "ky": 0.413, "tx": 0.68, "ty": 0.393, "cx": 0.35, "cy": 0.55, "ar": 1.4995},
  {"src": "img/online-6324298-mirror.jpg", "beta": -140.08, "kx": 0.335, "ky": 0.413, "tx": 0.32, "ty": 0.393, "cx": 0.65, "cy": 0.55, "ar": 1.4995},
  {"src": "img/online-7935634.jpg", "beta": 0.69, "kx": 0.712, "ky": 0.49, "tx": 0.822, "ty": 0.492, "cx": 0.5, "cy": 0.5, "ar": 1.4995},
  {"src": "img/online-7935634-mirror.jpg", "beta": 179.31, "kx": 0.288, "ky": 0.49, "tx": 0.178, "ty": 0.492, "cx": 0.5, "cy": 0.5, "ar": 1.4995},
  {"src": "img/online-7156135.jpg", "beta": -161.56, "kx": 0.235, "ky": 0.493, "tx": 0.183, "ty": 0.467, "cx": 0.78, "cy": 0.5, "ar": 1.4995},
  {"src": "img/online-7156135-mirror.jpg", "beta": -18.44, "kx": 0.765, "ky": 0.493, "tx": 0.817, "ty": 0.467, "cx": 0.22, "cy": 0.5, "ar": 1.4995},
  {"src": "img/online-7156111.jpg", "beta": -162.52, "kx": 0.199, "ky": 0.291, "tx": 0.165, "ty": 0.275, "cx": 0.48, "cy": 0.45, "ar": 1.4995},
  {"src": "img/online-7156111-mirror.jpg", "beta": -17.48, "kx": 0.801, "ky": 0.291, "tx": 0.835, "ty": 0.275, "cx": 0.52, "cy": 0.45, "ar": 1.4995},
  {"src": "img/online-2182981.jpg", "beta": 13.11, "kx": 0.713, "ky": 0.648, "tx": 0.754, "ty": 0.662, "cx": 0.25, "cy": 0.45, "ar": 1.4665},
  {"src": "img/online-2182981-mirror.jpg", "beta": 166.89, "kx": 0.287, "ky": 0.648, "tx": 0.246, "ty": 0.662, "cx": 0.75, "cy": 0.45, "ar": 1.4665},
  {"src": "img/online-8307717.jpg", "beta": 25.55, "kx": 0.38, "ky": 0.672, "tx": 0.433, "ty": 0.71, "cx": 0.35, "cy": 0.45, "ar": 1.4995},
  {"src": "img/online-8307717-mirror.jpg", "beta": 154.45, "kx": 0.62, "ky": 0.672, "tx": 0.567, "ty": 0.71, "cx": 0.65, "cy": 0.45, "ar": 1.4995},
  {"src": "img/online-9127740.jpg", "beta": 66.81, "kx": 0.586, "ky": 0.542, "tx": 0.61, "ty": 0.626, "cx": 0.42, "cy": 0.5, "ar": 1.4995},
  {"src": "img/online-9127740-mirror.jpg", "beta": 113.19, "kx": 0.414, "ky": 0.542, "tx": 0.39, "ty": 0.626, "cx": 0.58, "cy": 0.5, "ar": 1.4995},
  {"src": "img/online-6248433.jpg", "beta": 67.68, "kx": 0.536, "ky": 0.632, "tx": 0.556, "ty": 0.705, "cx": 0.62, "cy": 0.45, "ar": 1.4981},
  {"src": "img/online-6248433-mirror.jpg", "beta": 112.32, "kx": 0.464, "ky": 0.632, "tx": 0.444, "ty": 0.705, "cx": 0.38, "cy": 0.45, "ar": 1.4981},
  {"src": "img/online-7681083.jpg", "beta": 76.21, "kx": 0.476, "ky": 0.485, "tx": 0.494, "ty": 0.595, "cx": 0.65, "cy": 0.25, "ar": 1.4995},
  {"src": "img/online-7681083-mirror.jpg", "beta": 103.79, "kx": 0.524, "ky": 0.485, "tx": 0.506, "ty": 0.595, "cx": 0.35, "cy": 0.25, "ar": 1.4995},
  {"src": "img/online-8297486.jpg", "beta": 88.74, "kx": 0.468, "ky": 0.652, "tx": 0.469, "ty": 0.72, "cx": 0.25, "cy": 0.5, "ar": 1.4995},
  {"src": "img/online-8297486-mirror.jpg", "beta": 91.26, "kx": 0.532, "ky": 0.652, "tx": 0.531, "ty": 0.72, "cx": 0.75, "cy": 0.5, "ar": 1.4995},
  {"src": "img/online-8798909.jpg", "beta": 146.08, "kx": 0.454, "ky": 0.625, "tx": 0.417, "ty": 0.661, "cx": 0.65, "cy": 0.55, "ar": 1.4995},
  {"src": "img/online-8798909-mirror.jpg", "beta": 33.92, "kx": 0.546, "ky": 0.625, "tx": 0.583, "ty": 0.661, "cx": 0.35, "cy": 0.55, "ar": 1.4995},
  {"src": "img/online-8185880.jpg", "beta": 157.27, "kx": 0.43, "ky": 0.725, "tx": 0.379, "ty": 0.757, "cx": 0.55, "cy": 0.5, "ar": 1.4981},
  {"src": "img/online-8185880-mirror.jpg", "beta": 22.73, "kx": 0.57, "ky": 0.725, "tx": 0.621, "ty": 0.757, "cx": 0.45, "cy": 0.5, "ar": 1.4981},
  {"src": "img/online-7821491.jpg", "beta": -172.8, "kx": 0.532, "ky": 0.471, "tx": 0.49, "ty": 0.463, "cx": 0.5, "cy": 0.45, "ar": 1.4995},
  {"src": "img/online-7821491-mirror.jpg", "beta": -7.2, "kx": 0.468, "ky": 0.471, "tx": 0.51, "ty": 0.463, "cx": 0.5, "cy": 0.45, "ar": 1.4995},
  {"src": "img/online-6231790.jpg", "beta": -0.7, "kx": 0.538, "ky": 0.388, "tx": 0.589, "ty": 0.387, "cx": 0.5, "cy": 0.45, "ar": 1.4995},
  {"src": "img/online-6231790-mirror.jpg", "beta": -179.3, "kx": 0.462, "ky": 0.388, "tx": 0.411, "ty": 0.387, "cx": 0.5, "cy": 0.45, "ar": 1.4995},
  {"src": "img/online-8382325.jpg", "beta": -4.3, "kx": 0.695, "ky": 0.26, "tx": 0.739, "ty": 0.255, "cx": 0.5, "cy": 0.45, "ar": 1.4981},
  {"src": "img/online-8382325-mirror.jpg", "beta": -175.7, "kx": 0.305, "ky": 0.26, "tx": 0.261, "ty": 0.255, "cx": 0.5, "cy": 0.45, "ar": 1.4981},
  {"src": "img/online-4406815.jpg", "beta": -13.65, "kx": 0.476, "ky": 0.511, "tx": 0.498, "ty": 0.503, "cx": 0.5, "cy": 0.45, "ar": 1.4995},
  {"src": "img/online-4406815-mirror.jpg", "beta": -166.35, "kx": 0.524, "ky": 0.511, "tx": 0.502, "ty": 0.503, "cx": 0.5, "cy": 0.45, "ar": 1.4995},
  {"src": "img/online-36105540.jpg", "beta": -6.3, "kx": 0.508, "ky": 0.418, "tx": 0.55, "ty": 0.411, "cx": 0.5, "cy": 0.45, "ar": 1.4995},
  {"src": "img/online-36105540-mirror.jpg", "beta": -173.7, "kx": 0.492, "ky": 0.418, "tx": 0.45, "ty": 0.411, "cx": 0.5, "cy": 0.45, "ar": 1.4995},
  {"src": "img/online-8217489.jpg", "beta": 177.7, "kx": 0.472, "ky": 0.648, "tx": 0.388, "ty": 0.653, "cx": 0.5, "cy": 0.45, "ar": 1.4995},
  {"src": "img/online-8217489-mirror.jpg", "beta": 2.3, "kx": 0.528, "ky": 0.648, "tx": 0.612, "ty": 0.653, "cx": 0.5, "cy": 0.45, "ar": 1.4995},
  {"src": "img/online-16135465.jpg", "beta": -6.4, "kx": 0.278, "ky": 0.542, "tx": 0.343, "ty": 0.531, "cx": 0.5, "cy": 0.45, "ar": 1.4995},
  {"src": "img/online-16135465-mirror.jpg", "beta": -173.6, "kx": 0.722, "ky": 0.542, "tx": 0.657, "ty": 0.531, "cx": 0.5, "cy": 0.45, "ar": 1.4995},
  {"src": "img/online-9300262.jpg", "beta": -165.8, "kx": 0.088, "ky": 0.422, "tx": 0.017, "ty": 0.395, "cx": 0.5, "cy": 0.45, "ar": 1.4995},
  {"src": "img/online-9300262-mirror.jpg", "beta": -14.2, "kx": 0.912, "ky": 0.422, "tx": 0.983, "ty": 0.395, "cx": 0.5, "cy": 0.45, "ar": 1.4995},
  {"src": "img/online-3855599.jpg", "beta": -10.0, "kx": 0.728, "ky": 0.424, "tx": 0.8, "ty": 0.405, "cx": 0.5, "cy": 0.45, "ar": 1.4995},
  {"src": "img/online-3855599-mirror.jpg", "beta": -170.0, "kx": 0.272, "ky": 0.424, "tx": 0.2, "ty": 0.405, "cx": 0.5, "cy": 0.45, "ar": 1.4995},
  {"src": "img/online-8082897.jpg", "beta": -178.1, "kx": 0.275, "ky": 0.533, "tx": 0.234, "ty": 0.531, "cx": 0.5, "cy": 0.45, "ar": 1.4995},
  {"src": "img/online-8082897-mirror.jpg", "beta": -1.9, "kx": 0.725, "ky": 0.533, "tx": 0.766, "ty": 0.531, "cx": 0.5, "cy": 0.45, "ar": 1.4995},
  {"src": "img/online-8531227.jpg", "beta": -104.72, "kx": 0.64, "ky": 0.295, "tx": 0.623, "ty": 0.198, "cx": 0.5, "cy": 0.55, "ar": 1.5},
  {"src": "img/online-8531227-mirror.jpg", "beta": -75.28, "kx": 0.36, "ky": 0.295, "tx": 0.377, "ty": 0.198, "cx": 0.5, "cy": 0.55, "ar": 1.5},
  {"src": "img/online-4390049.jpg", "beta": -84.03, "kx": 0.49, "ky": 0.492, "tx": 0.505, "ty": 0.277, "cx": 0.3, "cy": 0.55, "ar": 1.5},
  {"src": "img/online-4390049-mirror.jpg", "beta": -95.97, "kx": 0.51, "ky": 0.492, "tx": 0.495, "ty": 0.277, "cx": 0.7, "cy": 0.55, "ar": 1.5},
  {"src": "img/online-5511577.jpg", "beta": -68.39, "kx": 0.587, "ky": 0.54, "tx": 0.615, "ty": 0.434, "cx": 0.5, "cy": 0.65, "ar": 1.5},
  {"src": "img/online-5511577-mirror.jpg", "beta": -111.61, "kx": 0.413, "ky": 0.54, "tx": 0.385, "ty": 0.434, "cx": 0.5, "cy": 0.65, "ar": 1.5},
  {"src": "img/online-15835603.jpg", "beta": -57.38, "kx": 0.657, "ky": 0.587, "tx": 0.692, "ty": 0.505, "cx": 0.3, "cy": 0.6, "ar": 1.5},
  {"src": "img/online-15835603-mirror.jpg", "beta": -122.62, "kx": 0.343, "ky": 0.587, "tx": 0.308, "ty": 0.505, "cx": 0.7, "cy": 0.6, "ar": 1.5},
  {"src": "img/online-7876797.jpg", "beta": 53.77, "kx": 0.374, "ky": 0.378, "tx": 0.417, "ty": 0.466, "cx": 0.55, "cy": 0.4, "ar": 1.5},
  {"src": "img/online-7876797-mirror.jpg", "beta": 126.23, "kx": 0.626, "ky": 0.378, "tx": 0.583, "ty": 0.466, "cx": 0.45, "cy": 0.4, "ar": 1.5},
  {"src": "img/online-8729982.jpg", "beta": 73.54, "kx": 0.433, "ky": 0.433, "tx": 0.461, "ty": 0.575, "cx": 0.35, "cy": 0.35, "ar": 1.498},
  {"src": "img/online-8729982-mirror.jpg", "beta": 106.46, "kx": 0.567, "ky": 0.433, "tx": 0.539, "ty": 0.575, "cx": 0.65, "cy": 0.35, "ar": 1.498},
  {"src": "img/online-8111871.jpg", "beta": 122.09, "kx": 0.472, "ky": 0.422, "tx": 0.436, "ty": 0.508, "cx": 0.6, "cy": 0.3, "ar": 1.498},
  {"src": "img/online-8111871-mirror.jpg", "beta": 57.91, "kx": 0.528, "ky": 0.422, "tx": 0.564, "ty": 0.508, "cx": 0.4, "cy": 0.3, "ar": 1.498},
  {"src": "img/online-8923075.jpg", "beta": 136.28, "kx": 0.418, "ky": 0.828, "tx": 0.365, "ty": 0.904, "cx": 0.6, "cy": 0.45, "ar": 1.5},
  {"src": "img/online-8923075-mirror.jpg", "beta": 43.72, "kx": 0.582, "ky": 0.828, "tx": 0.635, "ty": 0.904, "cx": 0.4, "cy": 0.45, "ar": 1.5},
  {"src": "img/online-7648252.jpg", "beta": 144.82, "kx": 0.638, "ky": 0.514, "tx": 0.568, "ty": 0.588, "cx": 0.5, "cy": 0.45, "ar": 1.5},
  {"src": "img/online-7648252-mirror.jpg", "beta": 35.18, "kx": 0.362, "ky": 0.514, "tx": 0.432, "ty": 0.588, "cx": 0.5, "cy": 0.45, "ar": 1.5},
  {"src": "img/online-6803527.jpg", "beta": 170.53, "kx": 0.18, "ky": 0.555, "tx": 0.104, "ty": 0.574, "cx": 0.55, "cy": 0.45, "ar": 1.5},
  {"src": "img/online-6803527-mirror.jpg", "beta": 9.47, "kx": 0.82, "ky": 0.555, "tx": 0.896, "ty": 0.574, "cx": 0.45, "cy": 0.45, "ar": 1.5},
  {"src": "img/online-8342265.jpg", "beta": 45.04, "kx": 0.474, "ky": 0.459, "tx": 0.542, "ty": 0.561, "cx": 0.45, "cy": 0.4, "ar": 1.4981},
  {"src": "img/online-8342265-mirror.jpg", "beta": 134.96, "kx": 0.526, "ky": 0.459, "tx": 0.458, "ty": 0.561, "cx": 0.55, "cy": 0.4, "ar": 1.4981},
  {"src": "img/online-8470034.jpg", "beta": 47.34, "kx": 0.297, "ky": 0.394, "tx": 0.356, "ty": 0.49, "cx": 0.5, "cy": 0.45, "ar": 1.4995},
  {"src": "img/online-8470034-mirror.jpg", "beta": 132.66, "kx": 0.703, "ky": 0.394, "tx": 0.644, "ty": 0.49, "cx": 0.5, "cy": 0.45, "ar": 1.4995},
  {"src": "img/online-5905926.jpg", "beta": 51.96, "kx": 0.256, "ky": 0.564, "tx": 0.328, "ty": 0.702, "cx": 0.55, "cy": 0.4, "ar": 1.4995},
  {"src": "img/online-5905926-mirror.jpg", "beta": 128.04, "kx": 0.744, "ky": 0.564, "tx": 0.672, "ty": 0.702, "cx": 0.45, "cy": 0.4, "ar": 1.4995},
  {"src": "img/online-8554617.jpg", "beta": 52.39, "kx": 0.504, "ky": 0.391, "tx": 0.56, "ty": 0.5, "cx": 0.45, "cy": 0.4, "ar": 1.4995},
  {"src": "img/online-8554617-mirror.jpg", "beta": 127.61, "kx": 0.496, "ky": 0.391, "tx": 0.44, "ty": 0.5, "cx": 0.55, "cy": 0.4, "ar": 1.4995},
  {"src": "img/online-5737461.jpg", "beta": 66.44, "kx": 0.539, "ky": 0.364, "tx": 0.58, "ty": 0.505, "cx": 0.55, "cy": 0.35, "ar": 1.4995},
  {"src": "img/online-5737461-mirror.jpg", "beta": 113.56, "kx": 0.461, "ky": 0.364, "tx": 0.42, "ty": 0.505, "cx": 0.45, "cy": 0.35, "ar": 1.4995},
  {"src": "img/online-8185920.jpg", "beta": 68.69, "kx": 0.356, "ky": 0.76, "tx": 0.381, "ty": 0.856, "cx": 0.4, "cy": 0.45, "ar": 1.4981},
  {"src": "img/online-8185920-mirror.jpg", "beta": 111.31, "kx": 0.644, "ky": 0.76, "tx": 0.619, "ty": 0.856, "cx": 0.6, "cy": 0.45, "ar": 1.4981},
  {"src": "img/online-7009470.jpg", "beta": 71.01, "kx": 0.428, "ky": 0.6, "tx": 0.456, "ty": 0.722, "cx": 0.4, "cy": 0.45, "ar": 1.4995},
  {"src": "img/online-7009470-mirror.jpg", "beta": 108.99, "kx": 0.572, "ky": 0.6, "tx": 0.544, "ty": 0.722, "cx": 0.6, "cy": 0.45, "ar": 1.4995},
  {"src": "img/online-8342279.jpg", "beta": 87.83, "kx": 0.451, "ky": 0.539, "tx": 0.455, "ty": 0.697, "cx": 0.55, "cy": 0.45, "ar": 1.4981},
  {"src": "img/online-8342279-mirror.jpg", "beta": 92.17, "kx": 0.549, "ky": 0.539, "tx": 0.545, "ty": 0.697, "cx": 0.45, "cy": 0.45, "ar": 1.4981},
  {"src": "img/online-7642124.jpg", "beta": 88.01, "kx": 0.412, "ky": 0.333, "tx": 0.416, "ty": 0.506, "cx": 0.6, "cy": 0.4, "ar": 1.4995},
  {"src": "img/online-7642124-mirror.jpg", "beta": 91.99, "kx": 0.588, "ky": 0.333, "tx": 0.584, "ty": 0.506, "cx": 0.4, "cy": 0.4, "ar": 1.4995},
  {"src": "img/online-3297288.jpg", "beta": 115.26, "kx": 0.638, "ky": 0.581, "tx": 0.593, "ty": 0.724, "cx": 0.6, "cy": 0.4, "ar": 1.4995},
  {"src": "img/online-3297288-mirror.jpg", "beta": 64.74, "kx": 0.362, "ky": 0.581, "tx": 0.407, "ty": 0.724, "cx": 0.4, "cy": 0.4, "ar": 1.4995},
  {"src": "img/online-7651655.jpg", "beta": 134.69, "kx": 0.657, "ky": 0.521, "tx": 0.588, "ty": 0.614, "cx": 0.55, "cy": 0.35, "ar": 1.3333},
  {"src": "img/online-7651655-mirror.jpg", "beta": 45.31, "kx": 0.343, "ky": 0.521, "tx": 0.412, "ty": 0.614, "cx": 0.45, "cy": 0.35, "ar": 1.3333},
  {"src": "img/online-6248540.jpg", "beta": 134.73, "kx": 0.405, "ky": 0.39, "tx": 0.335, "ty": 0.505, "cx": 0.65, "cy": 0.45, "ar": 1.6277},
  {"src": "img/online-6248540-mirror.jpg", "beta": 45.27, "kx": 0.595, "ky": 0.39, "tx": 0.665, "ty": 0.505, "cx": 0.35, "cy": 0.45, "ar": 1.6277},
  {"src": "img/online-8217518.jpg", "beta": -128.75, "kx": 0.431, "ky": 0.422, "tx": 0.393, "ty": 0.351, "cx": 0.68, "cy": 0.55, "ar": 1.4995},
  {"src": "img/online-8217518-mirror.jpg", "beta": -51.25, "kx": 0.569, "ky": 0.422, "tx": 0.607, "ty": 0.351, "cx": 0.32, "cy": 0.55, "ar": 1.4995},
  {"src": "img/online-8638227.jpg", "beta": -108.82, "kx": 0.562, "ky": 0.317, "tx": 0.542, "ty": 0.229, "cx": 0.32, "cy": 0.55, "ar": 1.4995},
  {"src": "img/online-8638227-mirror.jpg", "beta": -71.18, "kx": 0.438, "ky": 0.317, "tx": 0.458, "ty": 0.229, "cx": 0.68, "cy": 0.55, "ar": 1.4995},
  {"src": "img/online-8637958.jpg", "beta": -95.42, "kx": 0.373, "ky": 0.553, "tx": 0.362, "ty": 0.379, "cx": 0.55, "cy": 0.5, "ar": 1.4995},
  {"src": "img/online-8637958-mirror.jpg", "beta": -84.58, "kx": 0.627, "ky": 0.553, "tx": 0.638, "ty": 0.379, "cx": 0.45, "cy": 0.5, "ar": 1.4995},
  {"src": "img/online-3760324.jpg", "beta": -93.15, "kx": 0.136, "ky": 0.771, "tx": 0.128, "ty": 0.553, "cx": 0.58, "cy": 0.45, "ar": 1.4995},
  {"src": "img/online-3760324-mirror.jpg", "beta": -86.85, "kx": 0.864, "ky": 0.771, "tx": 0.872, "ty": 0.553, "cx": 0.42, "cy": 0.45, "ar": 1.4995},
  {"src": "img/online-41302327.jpg", "beta": -92.2, "kx": 0.331, "ky": 0.317, "tx": 0.328, "ty": 0.2, "cx": 0.62, "cy": 0.5, "ar": 1.4995},
  {"src": "img/online-41302327-mirror.jpg", "beta": -87.8, "kx": 0.669, "ky": 0.317, "tx": 0.672, "ty": 0.2, "cx": 0.38, "cy": 0.5, "ar": 1.4995},
  {"src": "img/online-8638232.jpg", "beta": -90.83, "kx": 0.472, "ky": 0.359, "tx": 0.471, "ty": 0.255, "cx": 0.38, "cy": 0.55, "ar": 1.4995},
  {"src": "img/online-8638232-mirror.jpg", "beta": -89.17, "kx": 0.528, "ky": 0.359, "tx": 0.529, "ty": 0.255, "cx": 0.62, "cy": 0.55, "ar": 1.4995},
  {"src": "img/online-3775123.jpg", "beta": -90.71, "kx": 0.281, "ky": 0.438, "tx": 0.28, "ty": 0.317, "cx": 0.62, "cy": 0.5, "ar": 1.4995},
  {"src": "img/online-3775123-mirror.jpg", "beta": -89.29, "kx": 0.719, "ky": 0.438, "tx": 0.72, "ty": 0.317, "cx": 0.38, "cy": 0.5, "ar": 1.4995},
  {"src": "img/online-7280264.jpg", "beta": -80.32, "kx": 0.756, "ky": 0.536, "tx": 0.767, "ty": 0.439, "cx": 0.5, "cy": 0.55, "ar": 1.5038},
  {"src": "img/online-7280264-mirror.jpg", "beta": -99.68, "kx": 0.244, "ky": 0.536, "tx": 0.233, "ty": 0.439, "cx": 0.5, "cy": 0.55, "ar": 1.5038},
  {"src": "img/online-15835598.jpg", "beta": -77.81, "kx": 0.653, "ky": 0.592, "tx": 0.668, "ty": 0.493, "cx": 0.32, "cy": 0.55, "ar": 1.426},
  {"src": "img/online-15835598-mirror.jpg", "beta": -102.19, "kx": 0.347, "ky": 0.592, "tx": 0.332, "ty": 0.493, "cx": 0.68, "cy": 0.55, "ar": 1.426},
  {"src": "img/online-15835597.jpg", "beta": -67.9, "kx": 0.648, "ky": 0.557, "tx": 0.671, "ty": 0.475, "cx": 0.32, "cy": 0.6, "ar": 1.448},
  {"src": "img/online-15835597-mirror.jpg", "beta": -112.1, "kx": 0.352, "ky": 0.557, "tx": 0.329, "ty": 0.475, "cx": 0.68, "cy": 0.6, "ar": 1.448},
  {"src": "img/online-15835660.jpg", "beta": -35.23, "kx": 0.481, "ky": 0.586, "tx": 0.532, "ty": 0.532, "cx": 0.38, "cy": 0.55, "ar": 1.4995},
  {"src": "img/online-15835660-mirror.jpg", "beta": -144.77, "kx": 0.519, "ky": 0.586, "tx": 0.468, "ty": 0.532, "cx": 0.62, "cy": 0.55, "ar": 1.4995},
  {"src": "img/online-9486649.jpg", "beta": -176.39, "kx": 0.132, "ky": 0.246, "tx": 0.056, "ty": 0.239, "cx": 0.68, "cy": 0.45, "ar": 1.498},
  {"src": "img/online-9486649-mirror.jpg", "beta": -3.61, "kx": 0.868, "ky": 0.246, "tx": 0.944, "ty": 0.239, "cx": 0.32, "cy": 0.45, "ar": 1.498},
  {"src": "img/online-5917719.jpg", "beta": -14.43, "kx": 0.565, "ky": 0.38, "tx": 0.674, "ty": 0.338, "cx": 0.25, "cy": 0.45, "ar": 1.5},
  {"src": "img/online-5917719-mirror.jpg", "beta": -165.57, "kx": 0.435, "ky": 0.38, "tx": 0.326, "ty": 0.338, "cx": 0.75, "cy": 0.45, "ar": 1.5},
  {"src": "img/online-4584538.jpg", "beta": 177.73, "kx": 0.175, "ky": 0.443, "tx": 0.094, "ty": 0.448, "cx": 0.62, "cy": 0.5, "ar": 1.502},
  {"src": "img/online-4584538-mirror.jpg", "beta": 2.27, "kx": 0.825, "ky": 0.443, "tx": 0.906, "ty": 0.448, "cx": 0.38, "cy": 0.5, "ar": 1.502},
  {"src": "img/online-13931376.jpg", "beta": -149.76, "kx": 0.166, "ky": 0.483, "tx": 0.091, "ty": 0.417, "cx": 0.28, "cy": 0.55, "ar": 1.5},
  {"src": "img/online-13931376-mirror.jpg", "beta": -30.24, "kx": 0.834, "ky": 0.483, "tx": 0.909, "ty": 0.417, "cx": 0.72, "cy": 0.55, "ar": 1.5},
  {"src": "img/online-9128108.jpg", "beta": -155.83, "kx": 0.259, "ky": 0.647, "tx": 0.189, "ty": 0.599, "cx": 0.62, "cy": 0.55, "ar": 1.502},
  {"src": "img/online-9128108-mirror.jpg", "beta": -24.17, "kx": 0.741, "ky": 0.647, "tx": 0.811, "ty": 0.599, "cx": 0.38, "cy": 0.55, "ar": 1.502},
  {"src": "img/online-8424986.jpg", "beta": -167.47, "kx": 0.268, "ky": 0.261, "tx": 0.16, "ty": 0.225, "cx": 0.65, "cy": 0.5, "ar": 1.498},
  {"src": "img/online-8424986-mirror.jpg", "beta": -12.53, "kx": 0.732, "ky": 0.261, "tx": 0.84, "ty": 0.225, "cx": 0.35, "cy": 0.5, "ar": 1.498},
  {"src": "img/online-34885771.jpg", "beta": -4.51, "kx": 0.88, "ky": 0.534, "tx": 0.956, "ty": 0.525, "cx": 0.25, "cy": 0.55, "ar": 1.5},
  {"src": "img/online-34885771-mirror.jpg", "beta": -175.49, "kx": 0.12, "ky": 0.534, "tx": 0.044, "ty": 0.525, "cx": 0.75, "cy": 0.55, "ar": 1.5},
  {"src": "img/online-15835624.jpg", "beta": -19.5, "kx": 0.483, "ky": 0.508, "tx": 0.56, "ty": 0.469, "cx": 0.42, "cy": 0.55, "ar": 1.426},
  {"src": "img/online-15835624-mirror.jpg", "beta": -160.5, "kx": 0.517, "ky": 0.508, "tx": 0.44, "ty": 0.469, "cx": 0.58, "cy": 0.55, "ar": 1.426},
  {"src": "img/online-21404901.jpg", "beta": -25.57, "kx": 0.823, "ky": 0.387, "tx": 0.879, "ty": 0.347, "cx": 0.72, "cy": 0.6, "ar": 1.5},
  {"src": "img/online-21404901-mirror.jpg", "beta": -154.43, "kx": 0.177, "ky": 0.387, "tx": 0.121, "ty": 0.347, "cx": 0.28, "cy": 0.6, "ar": 1.5},
  {"src": "img/online-7414036.jpg", "beta": -154.25, "kx": 0.538, "ky": 0.36, "tx": 0.491, "ty": 0.326, "cx": 0.78, "cy": 0.5, "ar": 1.4995},
  {"src": "img/online-7414036-mirror.jpg", "beta": -25.75, "kx": 0.462, "ky": 0.36, "tx": 0.509, "ty": 0.326, "cx": 0.22, "cy": 0.5, "ar": 1.4995},
  /*POOL_END*/
];
const CAMERA = [
/*CAMERA_START*/
  "img/online-1259327.jpg",
  "img/online-12969117.jpg",
  "img/online-3779430.jpg",
  "img/online-3779434.jpg",
  "img/online-652355.jpg",
  "img/online-8910370.jpg",
  "img/online-9681912.jpg",
  "img/online-7648477.jpg",
  "img/online-6140458.jpg",
  "img/online-12764797.jpg",
/*CAMERA_END*/
]; // cursor near center: they point straight at you

const S = 1.4; // sharp layer overscan (matches styles.css .sharp size)
const S_MIN = 0.72; // zoom range: S * S_MIN ~= 1.0, still covers the screen
const S_MAX = 1.9; // wider zoom range = exact aim in more spots
const SETTLE_MS = 2500; // how long the cursor must sit still (mouse)
const TAP_MS = 900; // taps lock on faster; the finger is already gone
const CIRC = 2 * Math.PI * 22; // lock-on ring circumference (r=22)
const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Photo loading: a direction-diverse core set loads first, then the
// rest immediately after (browser queues them). Aim considers the
// WHOLE pool from the start — restricting to loaded photos left huge
// coverage holes in the first seconds (spots with no candidate fell
// back to a point-at-camera photo). Unloaded photos just get a small
// score penalty so a loaded exact photo wins when one exists.
const loaded = {};
function preload(src, delay) {
  const im = new Image();
  im.onload = () => { loaded[src] = 1; };
  if (delay) setTimeout(() => (im.src = src), delay);
  else im.src = src;
}
const byBeta = [...PHOTOS].sort((a, b) => a.beta - b.beta);
const core = byBeta.filter((_, i) => i % Math.ceil(byBeta.length / 16) === 0);
const coreSrcs = new Set(core.map((p) => p.src));
core.forEach((p) => preload(p.src, 0));
const conn = navigator.connection || {};
const frugal = conn.saveData || /2g/.test(conn.effectiveType || "");
PHOTOS.filter((p) => !coreSrcs.has(p.src))
  .forEach((p, i) => preload(p.src, frugal ? 1500 + i * 200 : i * 15));
CAMERA.forEach((src) => preload(src, 0));

const layerA = document.getElementById("layerA");
const layerB = document.getElementById("layerB");
const zoomerA = document.getElementById("zoomerA");
const zoomerB = document.getElementById("zoomerB");
const bgA = document.getElementById("bgA");
const bgB = document.getElementById("bgB");
const photoA = document.getElementById("photoA");
const photoB = document.getElementById("photoB");
const ring = document.getElementById("ring");
const ringFg = document.getElementById("ringFg");
const hint = document.getElementById("hint");

let showingA = true;
let currentSrc = photoA.getAttribute("src");
let settleTimer = null;
let settleStart = 0;
let settleMs = SETTLE_MS;
let rafId = null;
let locked = false;
let showToken = 0;
const cursor = { x: window.innerWidth / 2, y: window.innerHeight / 2 };

function wrapDeg(d) {
  d = d % 360;
  if (d > 180) d -= 360;
  if (d < -180) d += 360;
  return d;
}
const cross = (a, b) => a.x * b.y - a.y * b.x;

// Image fractions -> fractions of the displayed element, accounting for
// the object-fit: cover crop on this viewport.
// (object-position q% puts the crop window at [q*(1-f), q*(1-f)+f].)
function toEl(fx, fy, p, W, H) {
  const A = W / H;
  const ar = p.ar;
  if (A >= ar) {
    const h = ar / A; // visible height fraction of the image
    return { x: fx, y: (fy - p.cy * (1 - h)) / h };
  }
  const w = A / ar; // visible width fraction of the image
  return { x: (fx - p.cx * (1 - w)) / w, y: fy };
}

// Element fractions -> screen pixels at zoom 1 (photo centered, S overscan).
function toScreen(ex, ey, W, H) {
  return { x: W / 2 + (ex - 0.5) * S * W, y: H / 2 + (ey - 0.5) * S * H };
}

// Score every loaded photo for aiming at (cx, cy) with zoom only.
// Returns the best {src, cx, cy, s} or a camera photo near the center.
function aimFor(cx, cy) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const min = Math.min(W, H);
  const C = { x: W / 2, y: H / 2 };
  const dx = cx - C.x;
  const dy = cy - C.y;
  if (Math.hypot(dx, dy) < min * 0.12) {
    const pool = CAMERA.filter((src) => loaded[src]);
    const src = (pool.length ? pool : CAMERA)[
      (Math.random() * (pool.length ? pool.length : CAMERA.length)) | 0
    ];
    return { src, cx: 0.5, cy: 0.45, s: 1 };
  }
  const theta = (Math.atan2(dy, dx) * 180) / Math.PI;
  const candidates = PHOTOS;

  // Passes: strict aim first, then progressively relaxed bounds so
  // some photo always answers, even in a corner the pool covers
  // thinly. Scoring still prefers exact aim and natural zoom, so the
  // relaxed bounds only matter when nothing strict exists.
  const passes = [
    { tol: 1, sMin: S_MIN, sMax: S_MAX, km: 0.18, tm: 0.02 },
    { tol: 2, sMin: 0.62, sMax: 2.2, km: 0.3, tm: 0.06 },
    { tol: 4, sMin: 0.55, sMax: 2.6, km: 0.45, tm: 0.12 },
  ];
  for (const pass of passes) {
    const scored = [];
    for (const p of candidates) {
      const k = toEl(p.kx, p.ky, p, W, H);
      const t = toEl(p.tx, p.ty, p, W, H);
      const K = toScreen(k.x, k.y, W, H);
      const T = toScreen(t.x, t.y, W, H);
      const fl = Math.hypot(T.x - K.x, T.y - K.y);
      if (fl < 20) continue;
      const u = { x: (T.x - K.x) / fl, y: (T.y - K.y) / fl };
      // Zoom about the center: knuckle travels along C->K. Solve the
      // zoom s where the finger ray passes through the cursor:
      //   cursor - C = s*(K - C) + t*u   (t = knuckle-to-cursor dist)
      const den = cross({ x: K.x - C.x, y: K.y - C.y }, u);
      if (Math.abs(den) < 1e-6) continue;
      let s = cross({ x: dx, y: dy }, u) / den;
      s = Math.max(pass.sMin, Math.min(pass.sMax, s));
      const Kp = { x: C.x + s * (K.x - C.x), y: C.y + s * (K.y - C.y) };
      const Tp = { x: C.x + s * (T.x - C.x), y: C.y + s * (T.y - C.y) };
      const miss = Math.abs(cross({ x: cx - Kp.x, y: cy - Kp.y }, u));
      const tdist = (cx - Kp.x) * u.x + (cy - Kp.y) * u.y;
      // Aim counts as exact if the ray passes within a few px, or
      // within ~3.5 degrees when the fingertip is far from the cursor.
      if (miss > Math.max(0.012 * min, Math.min(0.04 * tdist, 0.02 * min)) * pass.tol) continue;
      if (tdist < s * fl * 1.02) continue; // fingertip must not overshoot
      const km = pass.km * min; // hand may peek in from just off-screen
      const tm = pass.tm * min; // fingertip stays (nearly) visible
      if (Kp.x < -km || Kp.x > W + km || Kp.y < -km || Kp.y > H + km) continue;
      if (Tp.x < -tm || Tp.x > W + tm || Tp.y < -tm || Tp.y > H + tm) continue;
      const dAng = Math.abs(wrapDeg(theta - p.beta));
      const gap = tdist - s * fl; // fingertip-to-cursor distance
      const flImg = Math.hypot((p.tx - p.kx) * p.ar, p.ty - p.ky);
      let score =
        Math.abs(Math.log(s)) * 3.2 +
        dAng / 28 +
        // Fingertip far from the cursor reads as pointing at whatever
        // is in between; prefer photos whose finger lands near it.
        Math.max(0, gap / min - 0.22) * 2.2 +
        // Prefer person-scale photos over giant close-up hands.
        Math.max(0, (s * fl) / min - 0.35) * 1.2 +
        // Short fingers are harder to read (and calibrate) precisely.
        Math.max(0, 0.07 - flImg) * 6 +
        (miss / min) * 300; // accuracy above all
      if (!loaded[p.src]) score += 0.6; // prefer photos already in
      if (p.src === currentSrc) score += 0.9; // prefer a fresh face
      scored.push({ src: p.src, cx: p.cx, cy: p.cy, s, score });
    }
    if (scored.length) {
      scored.sort((a, b) => a.score - b.score);
      // A little randomness among near-best scores keeps it varied.
      const near = scored.filter((c) => c.score < scored[0].score + 0.25);
      return near[(Math.random() * near.length) | 0];
    }
  }
  // Should not happen with a full pool; answer with a camera photo.
  return { src: CAMERA[0], cx: 0.5, cy: 0.45, s: 1 };
}

function showPhoto(a) {
  const layer = showingA ? layerB : layerA;
  const hideLayer = showingA ? layerA : layerB;
  const zoomer = showingA ? zoomerB : zoomerA;
  const bg = showingA ? bgB : bgA;
  const sharp = showingA ? photoB : photoA;
  bg.src = a.src;
  sharp.src = a.src;
  const pos = `${(a.cx || 0.5) * 100}% ${(a.cy || 0.45) * 100}%`;
  bg.style.objectPosition = pos;
  sharp.style.objectPosition = pos;
  // Start a touch past the target zoom and settle into exact aim
  // while the layer crossfades in. Zoom is the only motion.
  const startS = REDUCED ? a.s : a.s * 1.045;
  zoomer.style.transition = "none";
  zoomer.style.transform = `scale(${startS})`;
  void zoomer.offsetWidth; // commit the starting zoom before animating
  zoomer.style.transition = "";
  zoomer.style.transform = `scale(${a.s})`;
  showingA = !showingA;
  currentSrc = a.src;
  locked = true;
  // Aim considers the whole pool even before every photo has loaded;
  // if this one is still in flight, hold the crossfade until it lands
  // so the user never sees a blank layer.
  const token = ++showToken;
  const reveal = () => {
    if (token !== showToken) return; // superseded by a newer lock
    layer.classList.add("visible");
    hideLayer.classList.remove("visible");
  };
  if (loaded[a.src] || sharp.complete) reveal();
  else {
    sharp.onload = reveal;
    setTimeout(reveal, 1200); // never wait forever
  }
}

// The cursor sat still long enough: aim a photo exactly at it.
function lockIn() {
  ring.classList.add("hidden");
  rafId = null;
  showPhoto(aimFor(cursor.x, cursor.y));
}

// Fills the lock-on ring while we wait for the cursor to settle.
function tick(now) {
  const p = Math.min(1, (now - settleStart) / settleMs);
  ringFg.style.strokeDashoffset = String(CIRC * (1 - p));
  ring.style.left = cursor.x + "px";
  ring.style.top = cursor.y + "px";
  rafId = p < 1 ? requestAnimationFrame(tick) : null;
}

function trackPointer(e, ms) {
  cursor.x = e.clientX;
  cursor.y = e.clientY;
  hint.classList.add("faded");
  ring.classList.remove("hidden");
  clearTimeout(settleTimer);
  settleMs = ms;
  settleStart = performance.now();
  settleTimer = setTimeout(lockIn, settleMs);
  if (rafId === null) rafId = requestAnimationFrame(tick);
}

// Mouse: hold the cursor still. Touch/pen: a tap counts too — a tap
// fires pointerdown but no pointermove, so without this nothing
// happens on a phone. Taps lock on faster since the finger is gone.
window.addEventListener("pointermove", (e) => trackPointer(e, SETTLE_MS));
window.addEventListener("pointerdown", (e) =>
  trackPointer(e, e.pointerType === "mouse" ? SETTLE_MS : TAP_MS)
);

// If the window changes shape after a lock-on, re-aim at the same spot.
let resizeTimer = null;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (!locked) return;
    cursor.x = Math.min(cursor.x, window.innerWidth - 1);
    cursor.y = Math.min(cursor.y, window.innerHeight - 1);
    showPhoto(aimFor(cursor.x, cursor.y));
  }, 250);
});
