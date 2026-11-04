$( document ).ready(function() {
	var urlParams = new URLSearchParams(window.location.search);
	var selectedcategory = urlParams.get('category');
	var selectedtag = urlParams.get('tag');
	var selectedyear = urlParams.get('year');
	
	var multipleCategories = filter_category.indexOf(',');

	//console.log("selectedcategory" + selectedcategory);
	
	function decodeTag(articleTag) {
		var textArea = document.createElement('textarea');
		textArea.innerHTML = articleTag;
		return textArea.value;
	}

	if (typeof filter_year !== 'undefined' && filter_year !== '' && selectedyear == null) {
		$('#listing-news-years-dropdown').val(filter_year).attr('selected', true);
		if(selectedyear != 'all'){
			$('.viewing_years').text(filter_year);
		}
	}
	
	if (typeof filter_category !== 'undefined' && filter_category !== '' && selectedcategory == null) {
		if (multipleCategories !== -1) {
			filter_category = 'all';
		}
		$('#blog-category-dropdown').val(filter_category).attr('selected', true);
		$('#listing-news-category-dropdown').val(filter_category).attr('selected', true);
		if(filter_category != 'all'){
			$('.viewing_categories').text(decodeTag(filter_category));
		}
	}
	
	if (typeof filter_tag !== 'undefined' && filter_tag !== '' && selectedtag == null) {
		if(filter_tag != 'all'){
			$('.viewing_tags').text(decodeTag(filter_tag));
		}
	}

	if(selectedyear != null){
		$('#listing-news-years-dropdown').val(selectedyear).attr('selected', true);
		if(selectedyear != 'all'){
			$('.viewing_years').text(selectedyear);
		}
	}

	if (selectedcategory != null){
		$('#blog-category-dropdown').val(selectedcategory).attr('selected', true);
		$('#listing-news-category-dropdown').val(selectedcategory).attr('selected', true);
		if(selectedcategory != 'all'){
			$('.viewing_categories').text(selectedcategory);
		}
	}

	if (selectedtag != null && selectedtag != 'all'){
		$('.viewing_tags').text(selectedtag);
	}

	$( "#blog-category-dropdown" ).change(function() {

		var selection = $(this).val();

		if(typeof search_root !== 'undefined' && search_root != ""){
			window.location = search_root + "?category=" + selection;

		}else{
			window.location = window.location.pathname + "?category=" + selection;
		}
		if(selectedcategory != 'all'){
			$('.viewing_categories').text(selectedcategory);
		}
	});

	if (selectedcategory != null){
		$('#news-category-dropdown').val(selectedcategory).attr('selected', true);
		if(selectedcategory != 'all'){
			$('.viewing_categories').text(selectedcategory);
		}
	}

	$( "#news-category-dropdown" ).change(function() {

		var selection = $(this).val();

		if(typeof search_root !== 'undefined' && search_root != ""){
			window.location = search_root + "?category=" + selection;

		}else{
			window.location = window.location.pathname + "?category=" + selection;
		}

	});

	$( "#news-listing-filter-submit" ).click(function() {

		var cat = $("#listing-news-category-dropdown").val();
		var year = $("#listing-news-years-dropdown").val();
		
		cat = encodeURIComponent(cat);

		if(typeof search_root !== 'undefined' && search_root != ""){
			window.location = search_root + "?category=" + cat + "&year=" + year;

		}else{
			window.location = window.location.pathname + "?category=" + cat + "&year=" + year;
		}
	});


});

