/**
 * @module paths
 */

/**
 * Like node path.join(). Change backslashes to slash. Resolves '.' and '..'. Returns '' for empty path (not '.')
 * 
 * @param {...string} paths - list of file path segments
 * @returns {string}
 * 
 * @example
 * assert.equal( joinPaths(),    '');
 * assert.equal( joinPaths('/'), '/');
 * assert.equal( joinPaths('/','/'), '/');
 * assert.equal( joinPaths('/','/','/','/'), '/');
 * assert.equal( joinPaths('a', '/b', 'c/'), 'a/b/c/');
 * assert.equal( joinPaths('/a', '/b/', 'c'), '/a/b/c');
 * assert.equal( joinPaths('\\a', '\\b\\', 'c'), '/a/b/c');
 * assert.equal( joinPaths('ordner\\unterordner', 'datei.txt'), 'ordner/unterordner/datei.txt')
 * assert.equal( joinPaths('/basis\\pfad/', '..\\ziel/'), '/basis/ziel/')
 * assert.equal( joinPaths('a', 'b', '..', '..'), '') // (instead of '.')
 * assert.equal( joinPaths('', '.', '\\'),'/', 'retains the root slash if one was provided')
 * assert.equal( joinPaths('', '.'), '')
 * 
 */
export function joinPaths(...paths) {
  // join all parts using '/' and replace backslashes directly with '/'
  const raw = paths
    .filter(p => typeof p === 'string' && p.length > 0)
    .join('/')
    .replace(/\\/g, '/');

  if (!raw) return '';

  const isAbsolute = raw.startsWith('/');
  const hasTrailingSlash = raw.endsWith('/') && raw.length > 1;
  const parts = raw.split('/');
  const stack = [];

  // Normalize path segments (ignore '.', resolve '..')
  for (const part of parts) {
    if (!part || part === '.') continue;
    
    if (part === '..') {
      if (stack.length > 0 && stack[stack.length - 1] !== '..') {
        stack.pop();
      } else if (!isAbsolute) {
        stack.push('..');
      }
    } else {
      stack.push(part);
    }
  }

  // assemble the result
  let result = (isAbsolute ? '/' : '') + stack.join('/');
  
  if (hasTrailingSlash && result !== '/') {
    result += '/';
  }

  return result === '.' ? '' : result;
}




/**
 * Function like Node's path.parse but with extra property 'path' in result, the 'dir' without 'root' part.
 * 
 * returns `{root, dir, path, base, name, ext}`
 *
 * @param {string} pathString - file path. Windows or Unix
 * @returns {object}
 * 
 * @example
 * | pathString        | root | dir      | path     | base       | name   | ext    |
 * | ---               | ---  | ---      | ---      | ---        | ---    | ---    |
 * | 'c:\dir\file.ext' | 'c:' | 'c:/dir' | '/dir'   | 'file.ext' | 'file' | '.ext' |
 * | 'c:/dir/file.ext' | 'c:' | 'c:/dir' | '/dir'   | 'file.ext' | 'file' | '.ext' |
 * | '/dir/file.ext'   | ''   | '/dir'   | '/dir'   | 'file.ext' | 'file' | '.ext' |
 * | 'dir/file.ext'    | ''   | 'dir'    | 'dir'    | 'file.ext' | 'file' | '.ext' |
 */
export function parsePath(pathString) {
    // standardize all backslashes
    const normalized = pathString.replace(/\\/g, '/');
    
    // determine the root/drive (including the following slash)
    let root = '';
    const driveMatch = normalized.match(/^([a-zA-Z]:)/);
    
    if (driveMatch) {
        // if a drive letter is present, the slash belongs to the root (e.g., "c:/")
        // if no slash follows (e.g., "c:file.ext"), it remains "c:"
        root = normalized[2] === '/' ? driveMatch[1] + '/' : driveMatch[1];
    } else if (normalized.startsWith('/')) {
        root = '/';
    }
    
    // separate directory (dir) and base filename (base)
    const lastSlashIndex = normalized.lastIndexOf('/');
    let dir = '';
    let base = normalized;
    
    if (lastSlashIndex !== -1) {
        base = normalized.slice(lastSlashIndex + 1);
        dir = normalized.slice(0, lastSlashIndex);
        
        // fix special cases for files located directly in the root
        if (dir === '/' || dir === driveMatch?.[1]) {
            dir = root;
        }
    } else if (driveMatch && root === driveMatch[1]) {
        // special case without slashes: "c:file.ext"
        dir = root;
    }
    
    // calculate the relative path to the file system root
    let path = '';
    if (dir && dir !== root) {
        path = dir.slice(root.length);
        // remove leading slashes, if present
        if (path.startsWith('/')) {
            path = path.slice(1);
        }
    }
    
    // separate the filename (name) and the extension (ext)
    const lastDotIndex = base.lastIndexOf('.');
    let name = base;
    let ext = '';
     
    if (lastDotIndex > 0) {
        name = base.slice(0, lastDotIndex);
        ext = base.slice(lastDotIndex);
    }
    
    return { root, dir, path, base, name, ext };
}


/**
 * like Node's path.relative POSIX variant
 * 
 * @param {string} from - file path. Windows or Unix
 * @param {string} to - file path. Windows or Unix
 * @returns {string}

 * 
 * @example
 * assert.equal( relativePath('',''), '');
 * assert.equal( relativePath('/data/orandea/test/aaa', '/data/orandea/impl/bbb'), '../../impl/bbb');
 * assert.equal( relativePath('C:\\orandea\\test\\aaa', 'C:\\orandea\\impl\\bbb'), '../../impl/bbb');
 * assert.equal( relativePath('orandea\\test\\aaa', 'orandea\\impl\\bbb'), '../../impl/bbb');
 * assert.equal( relativePath('orandea', 'orandea'), '');
 * assert.equal( relativePath('orandea\\test\\aaa', 'orandea\\test\\aaa\\bbb'), 'bbb');
 * 
 */
export function relativePath(from, to) {
  // normalize paths with joinPaths
  const fromParts = joinPaths(from).split('/').filter(Boolean);
  const toParts = joinPaths(to).split('/').filter(Boolean);
  let i = 0;
  while (i < fromParts.length && i < toParts.length && fromParts[i] === toParts[i]) {
    i++;
  }
  const up = Array(fromParts.length - i).fill('..');
  const down = toParts.slice(i);
  return [...up, ...down].join('/');
}
