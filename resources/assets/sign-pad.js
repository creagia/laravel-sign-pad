import SignaturePad from 'signature_pad';

const eSignpads = document.querySelectorAll('.e-signpad');

let submitted = false;

let pads = [];

eSignpads.forEach(function(eSignpad) {
    let canvas = eSignpad.querySelector('canvas'),
        signaturePad = new SignaturePad(canvas),
        submit = eSignpad.querySelector('.sign-pad-button-submit'),
        clear = eSignpad.querySelector('.sign-pad-button-clear'),
        disabledWithoutSignature = parseInt(eSignpad.getAttribute('data-disabled-without-signature'));

    pads.push({
        canvas: canvas,
        signaturePad: signaturePad,
        submit: submit,
        disabledWithoutSignature: disabledWithoutSignature,
        width: canvas.width,
        height: canvas.height,
    });

    signaturePad.addEventListener("beginStroke", () => {
        if(disabledWithoutSignature) {
            submit.removeAttribute('disabled');
        }
    });

    submit.addEventListener('click', (event) => {
        if (submitted) {
            event.preventDefault();
        }
        submitted = true;
        eSignpad.querySelector('.sign').value = signaturePad.toDataURL();
    });

    clear.addEventListener('click', () => {
        signaturePad.clear();
        if(disabledWithoutSignature) {
            submit.setAttribute('disabled', 'disabled');
        }
    })

});

let resizeCanvas = () => {
    pads.forEach(function(pad) {
        let canvas = pad.canvas,
            displayedWidth = canvas.clientWidth,
            displayedHeight = canvas.clientHeight;

        if (!displayedWidth || !displayedHeight) {
            return;
        }

        // SignaturePad maps the pointer in CSS pixels, so a pad shown smaller than its configured
        // size needs a bitmap that matches what is on screen, or strokes land away from the pointer.
        let ratio = 1,
            width = pad.width,
            height = pad.height;

        if (displayedWidth < pad.width) {
            ratio = Math.max(window.devicePixelRatio || 1, 1);
            width = Math.round(displayedWidth * ratio);
            height = Math.round(displayedHeight * ratio);
        }

        // Resizing the bitmap erases it, so leave the signature alone when the size has not changed.
        if (canvas.width === width && canvas.height === height) {
            return;
        }

        canvas.width = width;
        canvas.height = height;
        canvas.getContext("2d").scale(ratio, ratio);
        pad.signaturePad.clear();

        if(pad.disabledWithoutSignature) {
            pad.submit.setAttribute('disabled', 'disabled');
        }
    });
}

document.addEventListener('DOMContentLoaded', function (event) {
    resizeCanvas()
});

window.addEventListener("resize", function () {
    resizeCanvas()
});