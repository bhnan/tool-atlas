import { HAND_RUB, handPalmContact } from './hand-rub-kinematics.js';

// The broad palm face and the sliding direction share this local frame.
export function createHandPalm(THREE, RoundedBoxGeometry, material, side) {
  const hand = new THREE.Group();
  const palm = new THREE.Mesh(new RoundedBoxGeometry(HAND_RUB.palmThickness, HAND_RUB.palmHeight, HAND_RUB.palmLength, 4, HAND_RUB.palmCornerRadius), material);
  hand.add(palm);
  const thumb = new THREE.Mesh(new RoundedBoxGeometry(0.11, 0.22, 0.13, 3, 0.045), material);
  thumb.position.set(side * 0.02, -0.12, 0.30);
  thumb.rotation.z = side * 0.6;
  hand.add(thumb);
  poseHandPalm(hand, side, 0, HAND_RUB.palmY);
  return {hand,palm,side};
}
export function poseHandPalm(hand, side, offset, y) {
  const {centerX,centerZ} = handPalmContact(offset, side);
  hand.position.set(centerX,y,centerZ);
  hand.rotation.y = HAND_RUB.palmYaw;
}
