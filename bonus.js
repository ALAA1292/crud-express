/**
 * @param {string[]} strs
 * @return {string}
 */
var longestCommonPrefix = function(strs) {
    let commonPrefix = strs[0];

    for (let i = 1; i < strs.length; i++) {
        while (!strs[i].startsWith(commonPrefix)) {
            commonPrefix =  commonPrefix.slice(0, commonPrefix.length - 1);
        }
    }

    return  commonPrefix;
};

console.log(longestCommonPrefix(["flower","flow","flight"]))