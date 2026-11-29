/**
 * @module file-service
 * @version 1.3.1
 * @description client components for full file access in the backend
 */

import * as api from './file-service-api.js';
import * as tools from './file-tools.js';
import * as dlg from './file-dialog.js';
import i18n from './i18n.js';
import './flexible-select.js';
import * as paths from './paths.js';

const all = {...api, ...tools, ...dlg, i18n, ...paths}
export default all;

