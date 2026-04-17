const TINYWEBDB_URL = 'https://tinywebdb.appinventor.mit.edu';

// Rastgele kod üretme fonksiyonu
function generateRandomCode(length = 6) {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

// Dosyayı Base64'e çevirme
function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
    });
}

// TinyWebDB'ye veri kaydetme
async function storeValue(tag, value) {
    const formData = new URLSearchParams();
    formData.append('tag', tag);
    formData.append('value', JSON.stringify(value));

    const response = await fetch(`${TINYWEBDB_URL}/storeavalue`, {
        method: 'POST',
        body: formData,
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        }
    });

    if (!response.ok) throw new Error('Sunucu hatası');
    return await response.json();
}

// TinyWebDB'den veri çekme
async function getValue(tag) {
    const formData = new URLSearchParams();
    formData.append('tag', tag);

    const response = await fetch(`${TINYWEBDB_URL}/getvalue`, {
        method: 'POST',
        body: formData,
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        }
    });

    if (!response.ok) throw new Error('Sunucu hatası');
    const data = await response.json();
    // TinyWebDB formatı: ["VALUE", tag, value]
    return data[2];
}

// Yükleme işlemi
document.getElementById('uploadBtn').addEventListener('click', async () => {
    const fileInput = document.getElementById('fileInput');
    const status = document.getElementById('uploadStatus');
    const resultCode = document.getElementById('resultCode');
    const generatedCodeDisplay = document.getElementById('generatedCode');

    if (!fileInput.files[0]) {
        status.innerText = 'Lütfen bir dosya seçin.';
        status.style.color = 'red';
        return;
    }

    const file = fileInput.files[0];
    
    // Boyut kontrolü (TinyWebDB limitleri nedeniyle küçük dosyalar önerilir)
    if (file.size > 500 * 1024) { // 500KB limit
        status.innerText = 'Dosya çok büyük (Maksimum 500KB).';
        status.style.color = 'red';
        return;
    }

    try {
        status.innerText = 'Dosya hazırlanıyor...';
        status.style.color = 'blue';
        
        const base64Data = await fileToBase64(file);
        const fileObj = {
            name: file.name,
            type: file.type,
            data: base64Data
        };

        const code = generateRandomCode();
        status.innerText = 'Buluta yükleniyor...';
        
        await storeValue(code, fileObj);

        status.innerText = 'Yükleme başarılı!';
        status.style.color = 'green';
        
        generatedCodeDisplay.innerText = code;
        resultCode.style.display = 'block';
    } catch (error) {
        console.error(error);
        status.innerText = 'Hata oluştu: ' + error.message;
        status.style.color = 'red';
    }
});

// İndirme işlemi
document.getElementById('downloadBtn').addEventListener('click', async () => {
    const codeInput = document.getElementById('downloadCode');
    const status = document.getElementById('downloadStatus');
    const code = codeInput.value.trim().toUpperCase();

    if (!code) {
        status.innerText = 'Lütfen bir kod girin.';
        status.style.color = 'red';
        return;
    }

    try {
        status.innerText = 'Dosya aranıyor...';
        status.style.color = 'blue';

        const result = await getValue(code);
        
        if (!result || result === "") {
            status.innerText = 'Dosya bulunamadı veya kod hatalı.';
            status.style.color = 'red';
            return;
        }

        const fileObj = JSON.parse(result);
        
        status.innerText = 'Dosya indiriliyor...';
        
        const link = document.createElement('a');
        link.href = fileObj.data;
        link.download = fileObj.name;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        status.innerText = 'İndirme tamamlandı!';
        status.style.color = 'green';
    } catch (error) {
        console.error(error);
        status.innerText = 'Hata oluştu: ' + error.message;
        status.style.color = 'red';
    }
});

// Kopyalama fonksiyonu
window.copyCode = () => {
    const code = document.getElementById('generatedCode').innerText;
    navigator.clipboard.writeText(code).then(() => {
        alert('Kod kopyalandı: ' + code);
    });
};
