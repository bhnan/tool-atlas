import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {createSelectionController} from './selection.js';
import {createBoxFurnaceModel} from './box-furnace-core.js';
export function mountModel(options){return createBoxFurnaceModel({...options,THREE,OrbitControls,createSelectionController})}
