
document.getElementById('Hetong520').onsubmit = function(event) {
    event.preventDefault(); // 阻止默认表单提交
    
    const selectedOption = document.querySelector('input[name="option"]:checked');
    const customText = document.getElementById('customText').value;
    const userSpeech = document.getElementById('userSpeech').value;

    // 检查用户选择
    if (selectedOption.value === 'anonymous') {
        // 匿名选项的链接
        alert("😍😍!!你已提交成功!!😍😍"+"匿名者");
        const formUrl = 'https://docs.google.com/forms/d/1qbcLq6C-RsXmdSwpwskXYBCp3dk1X9KT2wkJEW4YV-E/formResponse' + '?entry.106641413='+ encodeURIComponent(userSpeech) +'&entry.1807176103=%E5%8C%BF%E5%90%8D';
        document.getElementById('Hetong520').reset();
        window.open(formUrl, '_blank'); // 在新标签页中打开表单
    } else if (selectedOption.value === 'custom') {
        // 自定选项的链接，使用用户输入填充
        if (customText.trim() === '') {
            alert("😍😍敬請輸入名字!!😍😍提交失败😭😭请重试😭😭");
            return; // 阻止进一步处理
        }

        const formUrl = 'https://docs.google.com/forms/d/1qbcLq6C-RsXmdSwpwskXYBCp3dk1X9KT2wkJEW4YV-E/formResponse' + '?entry.106641413='+ encodeURIComponent(userSpeech) + '&entry.1807176103=%E8%87%AA%E8%A8%82'+'&entry.758234252='+ encodeURIComponent(customText) ;
        alert("😍😍!!你已提交成功!!😍😍"+ encodeURIComponent(customText) );
        document.getElementById('Hetong520').reset();
        window.open(formUrl, '_blank'); // 在新标签页中打开表单
    }
};