let isUploading = false;

// Konfirmasi Keluar saat Upload
window.onbeforeunload = function() {
    if (isUploading) {
        return "Proses unggah sedang berjalan. Yakin ingin keluar?";
    }
};

// Fungsi Format Ukuran File
function formatBytes(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// Simulasi Proses Upload
function startUpload(isFolder) {
    const input = isFolder ? document.getElementById('folderInput') : document.getElementById('fileInput');
    if (input.files.length === 0) return;

    isUploading = true;
    const file = input.files[0];
    let totalSize = 0;
    for(let f of input.files) totalSize += f.size;

    document.getElementById('uploadInfo').style.display = 'block';
    document.getElementById('progCont').style.display = 'block';
    document.getElementById('fileNameDisplay').innerText = isFolder ? "Folder: " + file.webkitRelativePath.split('/')[0] : file.name;
    document.getElementById('fileSizeDisplay').innerText = "Ukuran: " + formatBytes(totalSize);

    let progress = 0;
    const interval = setInterval(() => {
        progress += Math.random() * 10;
        if (progress >= 100) {
            progress = 100;
            clearInterval(interval);
            saveFileToLocal(isFolder ? file.webkitRelativePath.split('/')[0] : file.name, totalSize);
            isUploading = false;
            alert("Berhasil diunggah!");
            location.href = 'index.html';
        }
        document.getElementById('progBar').style.width = progress + "%";
    }, 200);
}

// Simpan Data ke LocalStorage
function saveFileToLocal(name, size) {
    let files = JSON.parse(localStorage.getItem('mediaLs_files')) || [];
    files.push({ name: name, size: size, id: Date.now() });
    localStorage.setItem('mediaLs_files', JSON.stringify(files));
}

// Tampilkan Daftar File di Beranda
function displayFiles() {
    const list = document.getElementById('fileList');
    const files = JSON.parse(localStorage.getItem('mediaLs_files')) || [];
    list.innerHTML = "";

    files.forEach(file => {
        const item = document.createElement('div');
        item.className = 'file-item';
        const dlLink = window.location.origin + "/download.html?file=" + encodeURIComponent(file.name);
        
        item.innerHTML = `
            <div>
                <strong>${file.name}</strong><br>
                <small>${formatBytes(file.size)}</small>
            </div>
            <div>
                <button onclick="copyLink('${dlLink}')">Salin Link</button>
                <button style="border-color: #ff4444; color: #ff4444;" onclick="deleteFile(${file.id})">Hapus</button>
            </div>
        `;
        list.appendChild(item);
    });
}

// Pencarian File
function searchFile() {
    const query = document.getElementById('searchBar').value.toLowerCase();
    const items = document.getElementsByClassName('file-item');
    for (let item of items) {
        const text = item.innerText.toLowerCase();
        item.style.display = text.includes(query) ? "flex" : "none";
    }
}

// Salin Link
function copyLink(link) {
    navigator.clipboard.writeText(link);
    alert("Link disalin ke clipboard!");
}

// Hapus File
function deleteFile(id) {
    if (confirm("Apakah Anda yakin ingin menghapus file ini?")) {
        let files = JSON.parse(localStorage.getItem('mediaLs_files')) || [];
        files = files.filter(f => f.id !== id);
        localStorage.setItem('mediaLs_files', JSON.stringify(files));
        displayFiles();
    }
}

// Inisialisasi Halaman Download
function initDownload() {
    const params = new URLSearchParams(window.location.search);
    const fileName = params.get('file');
    const files = JSON.parse(localStorage.getItem('mediaLs_files')) || [];
    const fileData = files.find(f => f.name === fileName);

    if (fileData) {
        document.getElementById('dlName').innerText = fileData.name;
        document.getElementById('dlSize').innerText = "Ukuran: " + formatBytes(fileData.size);
        const btn = document.getElementById('dlBtn');
        btn.style.display = 'inline-block';
        btn.onclick = () => alert("Mulai mendownload " + fileData.name);
    } else {
        document.getElementById('dlName').innerText = "File Tidak Ditemukan!";
    }
}
