chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    const {name, data} = message;
    if(name==='save-image'){
        console.log(data,'data')
    }
    if(name==='save'){
        console.log(data,'base64')
        let time = getDateParams(data.time);
        let file_path = `处方数据/${time.year}${time.month}${time.day}/${data.sn}.jpg`
        let params = {
            ...data,
            file_path
        }
        downloadBase645(params,`${data.sn}.jpg`, 'image/jpeg')
    }
});
async function downloadBase645(data, filename, mimeType) {
    // 将 Base64 转换为 Blob
    let cleanBase64 = data.base64;
    console.log(data,'data')
    if (cleanBase64.indexOf('base64,')>=0) {
        cleanBase64 = cleanBase64.split('base64,')[1];
    }
    cleanBase64 = cleanBase64.replace(/\s/g, '').trim();

    const binaryString = atob(cleanBase64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }

    const blob = new Blob([bytes], { type: mimeType });

    const reader = new FileReader();
    const dataUrl = await new Promise((resolve) => {
        reader.onload = () => resolve(reader.result);
        reader.readAsDataURL(blob);
    });
    chrome.downloads.download({
        url: dataUrl,
        filename: data.file_path,
        saveAs: false,
        conflictAction: 'overwrite'
    }, (downloadId) => {
        if (chrome.runtime.lastError) {
            console.error('下载失败:', chrome.runtime.lastError);
        }
    });
}
function getDateParams(dateTimeStr) {

    const [datePart, timePart] = dateTimeStr.split(' ');

    let times = []
    if(datePart.indexOf('-')>=0){
        times = datePart.split('-');
    } else {
        times = datePart.split('/');
    }
    const [year, month, day] = times
    const [hours, minutes, seconds] = timePart.split(':');

    console.log('年:', year);      // 2025
    console.log('月:', month);     // 08
    console.log('日:', day);       // 21
    console.log('时:', hours);     // 10
    console.log('分:', minutes);   // 29
    console.log('秒:', seconds);   // 07
    return {
        year,
        month,
        day,
        hours,
        minutes,
        seconds
    }
}
