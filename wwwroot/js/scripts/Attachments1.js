/* ── DataTable (unchanged) ─────────────────────────────────── */
$('#tblAttachments').DataTable({
    'paging': false,
    'lengthChange': false,
    'searching': false,
    'ordering': false,
    'info': false,
    'autoWidth': false,
    'order': [[4, 'desc']],
    columnDefs: [
        { type: 'date-uk', targets: 4 }
    ]
});


/* ── Dropdown: show mandatory hint ────────────────────────── */
$('#ddlDocumentType').on('change', function () {
    debugger
    var selected = $(this).find('option:selected');
    var isMandatory = selected.data('mandatory') == 1;

    if (isMandatory) {
        $('#mandatoryHint').show();
    } else {
        $('#mandatoryHint').hide();
    }

    /* clear invalid styling when user picks a value */
    if ($(this).val() !== '') {
        $(this).removeClass('is-invalid');
    }

    /* sync hidden field so model binding picks it up on submit */
    $('#hidDocumentType').val($(this).val());
});


/* ── Add button (unchanged wiring) ────────────────────────── */
$('#btnAdd').click(function () {
    handleFileSelect();
});


/* ── Unchanged helper functions ────────────────────────────── */
function CheckFileExtension(filename) {
    if (!filename || typeof filename !== "string") {
        return false;
    }

    const blockedExtensions = [
        "ASPX", "ASHX", "PHP", "JSP",
        "EXE", "DLL", "BAT", "CMD", "JS"
    ];

    const parts = filename.toUpperCase().split(".");

    if (parts.some(p => blockedExtensions.includes(p))) {
        return false;
    }

    // Allowed extensions
    const allowedExtensions = [
        "PDF", "XLSX", "TXT", "PPT", "PNG",
        "JPG", "JPEG", "DOCX", "DOC",
        "XLS", "ZIP"
    ];

    // Trim whitespace
    filename = filename.trim();

    // Reject filenames without an extension
    const lastDotIndex = filename.lastIndexOf(".");
    if (lastDotIndex <= 0 || lastDotIndex === filename.length - 1) {
        return false;
    }

    // Extract extension
    const ext = filename.substring(lastDotIndex + 1).toUpperCase();

    return allowedExtensions.includes(ext);
}

function handleFileSelect() {
    debugger;

    /* ── NEW: validate dropdown first ── */
    var docType = $('#ddlDocumentType').val();
    var isDirect = $('#isDirect').val();
    if ((!docType || docType === '') && isDirect.toLowerCase()!="true") {
        $('#ddlDocumentType').addClass('is-invalid');
        AlertPopup('Please select a Document Type before adding a file.');
        return;
    }
    $('#ddlDocumentType').removeClass('is-invalid');
    /* ── end dropdown check ── */

    if (!window.File || !window.FileReader || !window.FileList || !window.Blob) {
        AlertPopup('The File APIs are not fully supported in this browser.');
        return;
    }

    input = document.getElementById('cpFileupload');
    if (!input) {
        AlertPopup("Um, couldn't find the fileinput element.");
    }
    else if (!input.files) {
        AlertPopup("This browser doesn't seem to support the `files` property of file inputs.");
    }
    else if (!input.files[0]) {
        AlertPopup("Please select a file before clicking 'Add'");
    } else if ((input.files[0].size / 1024 / 1024) > 10) {
        AlertPopup("File size should be below 10 MB");
    }
    else {
        debugger;
        file = input.files[0];

        if (CheckFileExtension(file.name)) {
            fr = new FileReader();
            fr.onload = receivedText;
            fr.readAsDataURL(file);
        } else {
            AlertPopup('Unsupported file format');
        }
    }
}

function RefreshItems(arItems) {
    debugger;
    if (arItems.Files != null && arItems.Files.length > 0) {
        $('#uploadFileList').empty();
        for (var intI = 0; intI < arItems.Files.length; intI++) {
            if (arItems.Files[intI].Name != "") {
                $('#uploadFileList').append(
                    '<li style="list-style-type: none;background-color: #0a7baf;color: white;padding: 5px;border-bottom: #89b7c1;border-bottom-style: solid;border-bottom-width: 1px;">' +
                    '<span>' + arItems.Files[intI].Name + '</span>' +
                    ' <small style="opacity:.75;">(' + (arItems.Files[intI].DocumentType || '') + ')</small>' +
                    ' <a href="#!" class="pull-right" onclick="deleteItem(this)"><i class="fa fa-times text-yellow"></i></a>' +
                    '</li>'
                );
            }
        }
    }
}

function deleteItem(itm) {
    debugger;
    var itm = $($(itm).parent().children()[0]).html();

    var lsData = $('#datFile').val();
    var jsonObj = JSON.parse(lsData);
    if (jsonObj != undefined && jsonObj != null) {

        var lsExistFileName = jsonObj.Files.filter(function (x) { return x.Name == itm });

        if (lsExistFileName != undefined && lsExistFileName != null && lsExistFileName.length > 0) {
            var idx = jsonObj.Files.indexOf(lsExistFileName[0]);
            if (idx > -1) {
                jsonObj.Files[idx].Name = "";
                jsonObj.Files[idx].File = "";
                jsonObj.Files[idx].DocumentType = "";
                $('#datFile').val(JSON.stringify(jsonObj));
                debugger;
                RefreshItems(jsonObj);
            }
        }
    }

    return false;
}

function receivedText() {
    debugger;
    $('#DataURL').val(fr.result);

    /* ── capture selected document type ── */
    var selectedDocType = $('#ddlDocumentType').val();

    var lsData = $('#datFile').val();
    var jsonObj = JSON.parse(lsData);
    if (jsonObj != undefined && jsonObj != null) {

        var lsExistFileName = jsonObj.Files.filter(function (x) { return x.Name == file.name });

        if (lsExistFileName == undefined || lsExistFileName == null || lsExistFileName.length == 0) {
            var fileAdded = false;
            for (var intF = 0; intF < jsonObj.Files.length; intF++) {

                if (jsonObj.Files[intF].Name == "") {
                    jsonObj.Files[intF].Name = file.name;
                    jsonObj.Files[intF].File = fr.result;
                    jsonObj.Files[intF].DocumentType = selectedDocType;   /* NEW */
                    $('#datFile').val(JSON.stringify(jsonObj));

                    $('#uploadFileList').append(
                        '<li style="list-style-type: none;background-color: #0a7baf;color: white;padding: 5px;border-bottom: #89b7c1;border-bottom-style: solid;border-bottom-width: 1px;">' +
                        '<span>' + file.name + '</span>' +
                        ' <small style="opacity:.75;">(' + selectedDocType + ')</small>' +
                        ' <a href="#!" class="pull-right" onclick="deleteItem(this)"><i class="fa fa-times text-yellow"></i></a>' +
                        '</li>'
                    );

                    fileAdded = true;
                    var input = $("#cpFileupload");
                    input.val("");
                    return;
                }
            }

            if (!fileAdded) {
                AlertPopup('Sorry you can upload 3 files only.');
            }
        } else {
            AlertPopup('Already file added');
        }
    }
}
