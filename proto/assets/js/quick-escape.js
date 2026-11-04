$(document).ready(function() {
	$("#quick-escape").on("click", function(e) {
		// Hide the contents of the page
		window.document.body.style.opacity = 0;
		// Replace the title
		window.document.title = "my usf - Google Search";
		// Get the value of the link's href
		const escapeURL = $(this).attr('href');
		// Change the URL to look like the href value
		history.replaceState(null, '', escapeURL);
		// Open a new tab
		window.open(escapeURL, "_blank");
		// Replace current tab
		window.location.replace("https://www.google.com/search?q=my+usf&sca_esv=f0ead55d09cdc2fd&source=hp&ei=cSD6aLzAAfOSwbkPsbGksQs&iflsig=AOw8s4IAAAAAaPougU6AUxBP7htO65fiZmTFMP6d2iwz&ved=0ahUKEwj8vJKMqrqQAxVzSTABHbEYKbYQ4dUDCBA&uact=5&oq=my+usf&gs_lp=Egdnd3Mtd2l6IgZteSB1c2YyBxAAGIAEGAoyBRAAGIAEMgUQABiABDIFEAAYgAQyBRAAGIAEMgcQABiABBgKMgUQABiABDIFEAAYgAQyBxAAGIAEGAoyBRAAGIAESO8ZUABYjBdwAHgAkAEAmAFdoAGIA6oBATa4AQPIAQD4AQGYAgagAqkDwgIKEAAYgAQYigUYQ8ICExAuGIAEGIoFGEMYxwEYrwEYjgXCAgsQABiABBixAxiDAcICEBAAGIAEGIoFGEMYsQMYgwHCAg4QLhiABBixAxjHARivAcICCxAAGIAEGIoFGJECmAMA4gMFEgExIECSBwE2oAe2IrIHATa4B6kDwgcFMC4zLjPIBxQ&sclient=gws-wiz");
		// Prevent default link behavior
		e.preventDefault();
	});

	$("#escape_tooltipBtn").attr({ "aria-expanded": false, "aria-controls": "escape_tooltipContent" });
	
	$("#escape_tooltipBtn").on("click", function(event) {
		$("#escape_tooltipStatus").text(($(this).attr("aria-expanded") == "false" ? "Hide" : "Show"));
		$(this).attr("aria-expanded", ($(this).attr("aria-expanded") == "false" ? true : false));
	});
	
	$(document).on("click", function (event) {
		const escapeTooltip = document.querySelector(".escape_tooltip");
		if (!escapeTooltip.contains(event.target)) {
			$("#escape_tooltipBtn").attr("aria-expanded", false);
			$("#escape_tooltipStatus").text("Show");
		}
	}).on("keyup", function(event) {
		if ((event.which === 27) && ($("#escape_tooltipBtn").attr("aria-expanded") == "true")) {
			$("#escape_tooltipBtn").attr("aria-expanded", false);
			$("#escape_tooltipStatus").text("Show");
		}
	});
});