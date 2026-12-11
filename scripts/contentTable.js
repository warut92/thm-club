//content table
//all str
	let allNotes =  document.getElementById('thm').innerHTML;

	//insert page tag for 
	allNotes = allNotes.replace(/<tr><td>next<\/td><\/tr>/gm, "<page>")
	document.getElementById('thm').innerHTML = allNotes;
	//get all title song namesd
	const songNames = allNotes.match(/<a name=\"[ก-๛A-z].*<\/a>/gm)

	//convert to str
	let songNamesStr = songNames.toString()
	//replace char for only name
	songNamesStr = songNamesStr.replace(/<a name=\"/g, "")
	songNamesStr = songNamesStr.replace(/\"/g, "")
	songNamesStr = songNamesStr.replace(/>.*?<\/a>/g, "")

	//split using , convert to array
	const songNamesArr = songNamesStr.split(",")

	let songNamesCont = ""
	for (let i = 0; i < songNamesArr.length; i++) {
		songNamesCont += "<a href=\"#" + songNamesArr[i] + "\">" + (i+1) + ". " + songNamesArr[i] + "</a><br>"
	}
	document.getElementById('contentTable').innerHTML = songNamesCont;


	// Get all HR elements
	const hrs = document.querySelectorAll('hr');

	if (hrs.length >= 2) {
		// Get all nodes between first and second <hr>
		let textBetween = '';
		let node = hrs[0].nextSibling;

		while (node && node !== hrs[1]) {
			if (node.nodeType === Node.TEXT_NODE) {
				textBetween += node.textContent.trim() + ' ';
			}
			node = node.nextSibling;
		}

		// console.log(textBetween.trim());
		document.title = textBetween + "(โน้ตดนตรีไทย ชมรมดนตรีไทย ชสว)";
	}

// =====================================================
// หน้าต่างสารบัญ: กดลิงก์ "สารบัญ" (href="#contentTable") แล้วเปิดเป็นหน้าต่างลอย
// กดชื่อเพลงเพื่อไปยังเพลงนั้น / กด ✕, Esc หรือพื้นที่นอกหน้าต่างเพื่อปิด
// =====================================================
(function contentTableDialog() {
	if (!songNamesArr.length || typeof HTMLDialogElement === 'undefined') return;

	const style = document.createElement('style');
	style.textContent = `
	#tocDialog { border: 2px solid var(--panel-border, #000); border-radius: 12px; padding: 0;
		background: var(--panel-base, #fff); color: inherit; width: min(420px, calc(100vw - 32px));
		max-height: min(75vh, 640px); box-shadow: 0 10px 40px rgba(0,0,0,.35); }
	#tocDialog::backdrop { background: rgba(0,0,0,.35); }
	#tocDialog .toc-head { display: flex; align-items: center; justify-content: space-between;
		padding: 10px 14px; background: var(--panel-bg, #e0e0e0); border-bottom: 1px solid var(--panel-border, #000);
		position: sticky; top: 0; font-size: 20px; font-weight: bold; }
	#tocDialog .toc-close { border: none; background: none; font-size: 22px; cursor: pointer; color: inherit; line-height: 1; padding: 2px 6px; }
	#tocDialog ol { margin: 0; padding: 6px 0; list-style: none; }
	#tocDialog li a { display: block; padding: 8px 16px; font-size: 18px; text-decoration: none; color: inherit; }
	#tocDialog li a:hover, #tocDialog li a:focus { background: var(--panel-bg, #e0e0e0); outline: none; }
	#tocDialog li a span { opacity: .55; margin-right: .5em; }
	@media print { #tocDialog { display: none !important; } }`;
	document.head.appendChild(style);

	const dialog = document.createElement('dialog');
	dialog.id = 'tocDialog';
	dialog.innerHTML =
		'<div class="toc-head">สารบัญ<button class="toc-close" aria-label="ปิด">✕</button></div>' +
		'<ol>' + songNamesArr.map((name, i) =>
			'<li><a href="#' + encodeURIComponent(name) + '" data-name="' + name.replace(/"/g, '&quot;') + '"><span>' +
			(i + 1) + '.</span>' + name.replace(/_/g, ' ') + '</a></li>').join('') + '</ol>';
	document.body.appendChild(dialog);

	dialog.querySelector('.toc-close').addEventListener('click', () => dialog.close());
	// คลิกที่พื้นหลัง (นอกกรอบหน้าต่าง) เพื่อปิด
	dialog.addEventListener('click', e => {
		const r = dialog.getBoundingClientRect();
		if (e.target === dialog && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) dialog.close();
	});
	dialog.querySelectorAll('li a').forEach(a => a.addEventListener('click', e => {
		e.preventDefault();
		dialog.close();
		const target = document.getElementsByName(a.dataset.name)[0];
		if (target) {
			target.scrollIntoView({ behavior: 'smooth', block: 'start' });
			history.replaceState(null, '', '#' + encodeURIComponent(a.dataset.name));
		}
	}));

	document.addEventListener('click', e => {
		const link = e.target.closest('a[href="#contentTable"]');
		if (!link) return;
		e.preventDefault();
		dialog.showModal();
	});
})();
