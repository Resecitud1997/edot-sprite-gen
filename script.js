document.addEventListener('DOMContentLoaded', () => {
    const dropZone = document.getElementById('drop-zone');
    const imageInput = document.getElementById('imageInput');
    const previewRef = document.getElementById('preview-ref');
    const btnGenerate = document.getElementById('btn-generate');
    const resultsArea = document.getElementById('results-area');
    const spritesGrid = document.getElementById('sprites-grid');
    const btnDownload = document.getElementById('btn-download');
    
    let uploadedImage = null;
    let generatedSpritesData = []; // Almacenará los Blobs de las imágenes

    // 1. Manejo de Subida de Imagen
    dropZone.addEventListener('click', () => imageInput.click());

    imageInput.addEventListener('change', (e) => handleFile(e.target.files[0]));
    
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.style.borderColor = '#ff4757';
    });

    dropZone.addEventListener('dragleave', (e) => {
        e.preventDefault();
        dropZone.style.borderColor = '#444';
    });

    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.style.borderColor = '#444';
        handleFile(e.dataTransfer.files[0]);
    });

    function handleFile(file) {
        if (file && file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = (e) => {
                uploadedImage = new Image();
                uploadedImage.src = e.target.result;
                uploadedImage.onload = () => {
                    previewRef.src = e.target.result;
                    previewRef.classList.remove('hidden');
                    dropZone.querySelector('p').classList.add('hidden');
                    btnGenerate.disabled = false;
                }
            };
            reader.readAsDataURL(file);
        }
    }

    // 2. Generación de Sprites (Simulación de IA)
    btnGenerate.addEventListener('click', async () => {
        btnGenerate.textContent = "Procesando...";
        btnGenerate.disabled = true;
        
        resultsArea.classList.remove('hidden');
        spritesGrid.innerHTML = '';
        generatedSpritesData = [];

        const assetType = document.getElementById('assetType').value;
        
        // Definir las acciones estándar según lo que pide Redot
        const actions = ['idle', 'walk', 'attack', 'jump', 'hit'];
        
        // Simular proceso asíncrono
        for (let action of actions) {
            // AQUÍ IRÍA LA LLAMADA A TU API DE IA REAL
            // Por ahora, usamos una función local que edita la imagen
            const blob = await mockAIGeneration(uploadedImage, action);
            
            generatedSpritesData.push({ name: `${assetType}_${action}.png`, data: blob });

            // Mostrar en pantalla
            const card = document.createElement('div');
            card.className = 'sprite-card';
            
            const img = document.createElement('img');
            img.src = URL.createObjectURL(blob);
            
            const label = document.createElement('p');
            label.textContent = action;
            label.style.fontSize = '0.8rem';
            label.style.marginTop = '5px';

            card.appendChild(img);
            card.appendChild(label);
            spritesGrid.appendChild(card);
        }

        btnGenerate.textContent = "Generar Sprites";
        btnGenerate.disabled = false;
    });

    // 3. Función Mock (Simula la IA pixelando la imagen)
    function mockAIGeneration(imgElement, action) {
        return new Promise((resolve) => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            
            // Tamaño estándar de sprite
            const size = 64; 
            canvas.width = size;
            canvas.height = size;

            // Dibujar imagen re-escalada (efecto pixelado básico)
            ctx.imageSmoothingEnabled = false;
            
            // Simple variación de color para simular diferentes "estados"
            let filter = 'grayscale(100%)'; 
            if(action === 'attack') filter = 'sepia(100%)';
            if(action === 'hit') filter = 'invert(100%)';
            
            ctx.filter = filter;
            ctx.drawImage(imgElement, 0, 0, size, size);

            canvas.toBlob((blob) => {
                resolve(blob);
            }, 'image/png');
        });
    }

    // 4. Crear y Descargar ZIP
    btnDownload.addEventListener('click', () => {
        const zip = new JSZip();
        const folderName = document.getElementById('assetType').value + "_sprites_redot";
        const folder = zip.folder(folderName);

        // Añadir imágenes al zip
        generatedSpritesData.forEach(item => {
            folder.file(item.name, item.data);
        });

        // Añadir un archivo de texto extra para instrucciones
        folder.file("leeme.txt", "Sprites generados para Redot Engine v4.4\nImportar como Texture2D.");

        zip.generateAsync({type:"blob"})
        .then(function(content) {
            saveAs(content, `${folderName}.zip`);
        });
    });
});
